<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StockLogHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_view_stock_history_or_export_it(): void
    {
        $this->get(route('stock-logs.index'))->assertRedirect(route('login'));
        $this->get(route('stock-logs.export'))->assertRedirect(route('login'));
    }

    public function test_history_filters_by_product_type_and_date_range(): void
    {
        $user = User::factory()->create(['name' => 'Admin User']);
        $beans = Product::factory()->create(['name' => 'Espresso Beans', 'sku' => 'BEV-001', 'unit' => 'kg']);
        $milk = Product::factory()->create(['name' => 'Oat Milk', 'sku' => 'BEV-002', 'unit' => 'ltr']);

        StockLog::factory()->for($beans)->for($user)->stockIn()->create([
            'created_at' => '2026-12-01 09:00:00',
        ]);
        StockLog::factory()->for($beans)->for($user)->stockOut()->create([
            'created_at' => '2026-12-10 09:00:00',
        ]);
        StockLog::factory()->for($milk)->for($user)->stockIn()->create([
            'created_at' => '2026-12-10 11:00:00',
        ]);

        $this->actingAs($user)
            ->get(route('stock-logs.index', [
                'product_id' => $beans->id,
                'type' => 'out',
                'date_from' => '2026-12-05',
                'date_to' => '2026-12-10',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('StockLogs/Index')
                ->has('logs.data', 1)
                ->where('logs.data.0.product_id', $beans->id)
                ->where('logs.data.0.type', 'out')
                ->where('filters.product_id', $beans->id)
                ->where('filters.type', 'out')
                ->where('filters.date_from', '2026-12-05')
                ->where('filters.date_to', '2026-12-10')
                ->has('products', 2)
            );
    }

    public function test_history_rejects_an_inverted_date_range(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('stock-logs.index'))
            ->get(route('stock-logs.index', [
                'date_from' => '2026-12-10',
                'date_to' => '2026-12-01',
            ]))
            ->assertSessionHasErrors('date_to')
            ->assertRedirect(route('stock-logs.index'));
    }

    public function test_export_streams_filtered_logs_as_csv(): void
    {
        $this->travelTo('2026-12-16 14:05:09');

        $user = User::factory()->create(['name' => 'Admin User']);
        $beans = Product::factory()->create(['name' => 'Espresso Beans', 'sku' => 'BEV-001', 'unit' => 'kg']);
        $milk = Product::factory()->create(['name' => 'Oat Milk', 'sku' => 'BEV-002', 'unit' => 'ltr']);

        StockLog::factory()->for($beans)->for($user)->stockIn()->create([
            'quantity' => 10,
            'stock_after' => 10,
            'notes' => 'Opening, stock',
            'created_at' => '2026-12-15 08:30:00',
        ]);
        StockLog::factory()->for($milk)->for($user)->stockOut()->create([
            'quantity' => 2,
            'stock_after' => 4,
            'created_at' => '2026-12-15 09:00:00',
        ]);

        $response = $this->actingAs($user)
            ->get(route('stock-logs.export', [
                'product_id' => $beans->id,
                'type' => 'in',
                'date_from' => '2026-12-15',
                'date_to' => '2026-12-15',
            ]));

        $response->assertOk();
        $response->assertDownload('stock-logs-2026-12-16-140509.csv');
        $this->assertStringStartsWith('text/csv', $response->headers->get('Content-Type'));

        $content = $response->streamedContent();

        $this->assertStringStartsWith("\xEF\xBB\xBF", $content);

        $rows = array_map(
            fn (string $line): array => str_getcsv($line, ',', '"', ''),
            array_filter(explode("\n", substr($content, 3))),
        );

        $this->assertSame(
            ['Date', 'Product', 'SKU', 'Unit', 'Type', 'Quantity', 'Stock After', 'User', 'Notes'],
            $rows[0],
        );
        $this->assertCount(2, $rows, 'Only the product/type/date-filtered log should be exported.');
        $this->assertSame(
            ['2026-12-15 08:30:00', 'Espresso Beans', 'BEV-001', 'kg', 'in', '10', '10', 'Admin User', 'Opening, stock'],
            $rows[1],
        );
    }
}
