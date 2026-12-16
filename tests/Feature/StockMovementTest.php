<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StockMovementTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_record_stock_movements(): void
    {
        $product = Product::factory()->create();

        $this->post(route('products.stock.store', $product), [
            'type' => 'in',
            'quantity' => 5,
        ])->assertRedirect(route('login'));

        $this->assertDatabaseCount('stock_logs', 0);
    }

    public function test_stock_in_increments_stock_and_records_a_log(): void
    {
        $this->travelTo('2026-12-16 10:30:00');

        $user = User::factory()->create(['name' => 'Admin User']);
        $product = Product::factory()->create([
            'name' => 'Espresso Beans',
            'stock' => 8,
            'unit' => 'kg',
        ]);

        $response = $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.stock.store', $product), [
                'type' => 'in',
                'quantity' => 12,
                'notes' => ' Delivery PO-2041 ',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Added 12 kg of Espresso Beans. New stock: 20.');

        $this->assertSame(20, $product->refresh()->stock);

        $log = StockLog::query()->sole();

        $this->assertSame($product->id, $log->product_id);
        $this->assertSame($user->id, $log->user_id);
        $this->assertSame(StockLog::TYPE_IN, $log->type);
        $this->assertSame(12, $log->quantity);
        $this->assertSame(20, $log->stock_after);
        $this->assertSame('Delivery PO-2041', $log->notes);
        $this->assertSame('2026-12-16 10:30:00', $log->created_at->format('Y-m-d H:i:s'));
    }

    public function test_stock_out_decrements_stock_and_records_a_log(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'name' => 'Oat Milk 1L',
            'stock' => 10,
            'unit' => 'ltr',
        ]);

        $response = $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.stock.store', $product), [
                'type' => 'out',
                'quantity' => 4,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Removed 4 ltr of Oat Milk 1L. New stock: 6.');

        $this->assertSame(6, $product->refresh()->stock);

        $log = StockLog::query()->sole();

        $this->assertSame(StockLog::TYPE_OUT, $log->type);
        $this->assertSame(4, $log->quantity);
        $this->assertSame(6, $log->stock_after);
        $this->assertNull($log->notes);
    }

    public function test_stock_out_above_available_stock_is_rejected_without_changes(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'name' => 'House Blend Coffee',
            'stock' => 3,
            'unit' => 'pcs',
        ]);

        $response = $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.stock.store', $product), [
                'type' => 'out',
                'quantity' => 5,
            ]);

        $response
            ->assertSessionHasErrors([
                'quantity' => 'Insufficient stock: only 3 pcs of House Blend Coffee available.',
            ])
            ->assertRedirect(route('products.index'));

        $this->assertSame(3, $product->refresh()->stock);
        $this->assertDatabaseCount('stock_logs', 0);
    }

    public function test_movement_requires_a_valid_type_and_positive_quantity(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 10]);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.stock.store', $product), [
                'type' => 'sideways',
                'quantity' => 0,
                'notes' => str_repeat('a', 501),
            ])
            ->assertSessionHasErrors(['type', 'quantity', 'notes'])
            ->assertRedirect(route('products.index'));

        $this->assertSame(10, $product->refresh()->stock);
        $this->assertDatabaseCount('stock_logs', 0);
    }
}
