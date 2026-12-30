<?php

namespace Tests\Feature;

use App\Actions\RecordStockMovement;
use App\Models\Product;
use App\Models\StockLog;
use App\Models\Unit;
use App\Models\User;
use App\Support\InventoryCache;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InventoryInvariantsTest extends TestCase
{
    use RefreshDatabase;

    public function test_stock_out_above_available_stock_is_rejected_without_mutating_stock_or_logs(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'name' => 'House Blend Coffee',
            'stock' => 3,
            'unit' => 'pcs',
        ]);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.stock.store', $product), [
                'type' => StockLog::TYPE_OUT,
                'quantity' => 5,
            ])
            ->assertSessionHasErrors([
                'quantity' => 'Insufficient stock: only 3 pcs of House Blend Coffee available.',
            ])
            ->assertRedirect(route('products.index'));

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock' => 3,
        ]);
        $this->assertDatabaseCount('stock_logs', 0);
    }

    public function test_record_stock_movement_invalidates_catalog_and_dashboard_caches(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'stock' => 10,
            'min_stock' => 5,
        ]);

        $cache = app(InventoryCache::class);

        // Warm cached values before the movement.
        $this->assertSame(0, $cache->lowStockCount());
        $this->assertSame(1, $cache->dashboardData()['summary']['totalProducts']);
        $this->assertSame(10, $cache->dashboardData()['summary']['totalStockUnits']);

        $catalogVersionBefore = $cache->version('inventory:ver:catalog');
        $dashboardVersionBefore = $cache->version('inventory:ver:dashboard');

        app(RecordStockMovement::class)->handle(
            product: $product,
            type: StockLog::TYPE_OUT,
            quantity: 7,
            user: $user,
        );

        $this->assertGreaterThan($catalogVersionBefore, $cache->version('inventory:ver:catalog'));
        $this->assertGreaterThan($dashboardVersionBefore, $cache->version('inventory:ver:dashboard'));

        // Subsequent reads must bypass the previous cached values.
        $this->assertSame(1, $cache->lowStockCount());

        $dashboard = $cache->dashboardData();
        $this->assertSame(3, $dashboard['summary']['totalStockUnits']);
        $this->assertSame(1, $dashboard['summary']['lowStockCount']);
        $this->assertSame(1, $dashboard['health']['low']);
        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_csv_export_only_includes_logs_matching_the_type_filter(): void
    {
        $user = User::factory()->create(['name' => 'Admin User']);
        $product = Product::factory()->create([
            'name' => 'Espresso Beans',
            'sku' => 'BEV-001',
            'unit' => 'kg',
        ]);

        StockLog::factory()->for($product)->for($user)->stockIn()->create([
            'quantity' => 10,
            'stock_after' => 10,
            'notes' => 'Inbound delivery',
            'created_at' => '2026-12-15 08:30:00',
        ]);
        StockLog::factory()->for($product)->for($user)->stockOut()->create([
            'quantity' => 2,
            'stock_after' => 8,
            'notes' => 'Outbound sale',
            'created_at' => '2026-12-15 09:00:00',
        ]);

        $response = $this->actingAs($user)
            ->get(route('stock-logs.export', ['type' => StockLog::TYPE_IN]));

        $response->assertOk();

        $content = $response->streamedContent();
        $rows = array_map(
            fn (string $line): array => str_getcsv($line, ',', '"', ''),
            array_filter(explode("\n", substr($content, 3))),
        );

        $this->assertCount(2, $rows, 'The export should contain the header and only the matching in log.');
        $this->assertSame(StockLog::TYPE_IN, $rows[1][4]);
        $this->assertSame('Inbound delivery', $rows[1][8]);
        $this->assertStringNotContainsString('Outbound sale', $content);
    }

    public function test_unit_cannot_be_deleted_while_a_product_uses_it(): void
    {
        $user = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['name' => 'bottle']);
        Product::factory()->create(['unit' => $unit->name]);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->delete(route('units.destroy', $unit))
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('error', '"bottle" is used by products and cannot be deleted.');

        $this->assertDatabaseHas('units', [
            'id' => $unit->id,
            'name' => 'bottle',
        ]);
    }
}
