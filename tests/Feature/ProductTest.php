<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_view_the_product_catalog(): void
    {
        $this->get(route('products.index'))
            ->assertRedirect(route('login'));
    }

    public function test_catalog_lists_products_and_filters_by_search_and_category(): void
    {
        $beverages = Category::factory()->create(['name' => 'Beverages']);
        $snacks = Category::factory()->create(['name' => 'Snacks']);

        Product::factory()->for($beverages)->create([
            'sku' => 'BEV-001',
            'name' => 'Espresso Beans',
        ]);
        Product::factory()->for($snacks)->create([
            'sku' => 'SNK-001',
            'name' => 'Dark Chocolate',
        ]);
        Product::factory()->for($snacks)->create([
            'sku' => 'SNK-002',
            'name' => 'Espresso Cookies',
        ]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Index')
                ->has('products.data', 3)
                ->has('categories', 2)
            );

        // Category filter narrows to Snacks.
        $this->actingAs($user)
            ->get(route('products.index', ['category' => $snacks->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Index')
                ->has('products.data', 2)
                ->where('filters.category', $snacks->id)
            );

        // Search matches SKU or name, combined with the category filter.
        $this->actingAs($user)
            ->get(route('products.index', ['search' => 'espresso', 'category' => $snacks->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Index')
                ->has('products.data', 1)
                ->where('products.data.0.sku', 'SNK-002')
                ->where('filters.search', 'espresso')
            );
    }

    public function test_product_can_be_created_with_opening_stock_recorded_as_stock_in(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        $category = Category::factory()->create();
        $image = UploadedFile::fake()->image('beans.jpg');

        $response = $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.store'), [
                'sku' => '  bev-006 ',
                'name' => 'Cold Brew Bottle',
                'category_id' => $category->id,
                'unit' => 'PCS',
                'min_stock' => 4,
                'price' => '4.50',
                'opening_stock' => 12,
                'image' => $image,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Product "Cold Brew Bottle" created.');

        $product = Product::query()->sole();

        $this->assertSame('BEV-006', $product->sku);
        $this->assertSame('pcs', $product->unit);
        $this->assertSame(12, $product->stock);
        $this->assertSame('4.50', $product->price);
        $this->assertSame($category->id, $product->category_id);
        $this->assertNotNull($product->image_path);
        Storage::disk('public')->assertExists($product->image_path);

        $log = StockLog::query()->sole();

        $this->assertSame($product->id, $log->product_id);
        $this->assertSame($user->id, $log->user_id);
        $this->assertSame(StockLog::TYPE_IN, $log->type);
        $this->assertSame(12, $log->quantity);
        $this->assertSame(12, $log->stock_after);
        $this->assertSame('Opening stock', $log->notes);
    }

    public function test_product_creation_rejects_missing_fields_and_duplicate_sku(): void
    {
        $user = User::factory()->create();
        Product::factory()->create(['sku' => 'BEV-001']);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.store'), [
                'sku' => 'bev-001',
                'name' => '',
                'unit' => '',
                'min_stock' => -1,
                'price' => 'free',
                'opening_stock' => -2,
            ])
            ->assertSessionHasErrors(['sku', 'name', 'unit', 'min_stock', 'price', 'opening_stock'])
            ->assertRedirect(route('products.index'));

        $this->assertDatabaseCount('products', 1);
        $this->assertDatabaseCount('stock_logs', 0);
    }

    public function test_product_can_be_updated_without_changing_its_stock(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        $product = Product::factory()->create([
            'sku' => 'OLD-001',
            'name' => 'Old Name',
            'stock' => 17,
            'unit' => 'pcs',
            'min_stock' => 5,
            'image_path' => 'products/old.jpg',
        ]);
        Storage::disk('public')->put('products/old.jpg', 'old-image');

        $response = $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.update', $product), [
                '_method' => 'put',
                'sku' => 'new-002',
                'name' => 'New Name',
                'category_id' => null,
                'unit' => 'box',
                'min_stock' => 3,
                'price' => '9.99',
                'remove_image' => '0',
                'stock' => 999,
                'image' => UploadedFile::fake()->image('new.png'),
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Product "New Name" updated.');

        $product->refresh();

        $this->assertSame('NEW-002', $product->sku);
        $this->assertSame('New Name', $product->name);
        $this->assertSame('box', $product->unit);
        $this->assertSame(3, $product->min_stock);
        $this->assertSame('9.99', $product->price);
        $this->assertSame(17, $product->stock);
        $this->assertDatabaseCount('stock_logs', 0);

        Storage::disk('public')->assertMissing('products/old.jpg');
        Storage::disk('public')->assertExists($product->image_path);
    }

    public function test_product_with_stock_history_cannot_be_deleted(): void
    {
        $user = User::factory()->admin()->create();
        $product = Product::factory()->create(['name' => 'Tracked Item']);
        StockLog::factory()->for($product)->for($user)->create();

        $this->actingAs($user)
            ->from(route('products.index'))
            ->delete(route('products.destroy', $product))
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('error', '"Tracked Item" has stock history and cannot be deleted.');

        $this->assertModelExists($product);
    }

    public function test_product_without_stock_history_can_be_deleted(): void
    {
        Storage::fake('public');

        $user = User::factory()->admin()->create();
        $product = Product::factory()->create([
            'name' => 'Untracked Item',
            'image_path' => 'products/untracked.jpg',
        ]);
        Storage::disk('public')->put('products/untracked.jpg', 'image');

        $this->actingAs($user)
            ->from(route('products.index'))
            ->delete(route('products.destroy', $product))
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Product "Untracked Item" deleted.');

        $this->assertSoftDeleted($product);
        Storage::disk('public')->assertExists('products/untracked.jpg');

        $product->forceDelete();

        Storage::disk('public')->assertMissing('products/untracked.jpg');
    }

    public function test_archived_product_keeps_its_stock_history_and_sku_can_be_reused(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'name' => 'Archived Beans',
            'sku' => 'BEV-001',
        ]);
        StockLog::factory()->for($product)->for($user)->create();

        $product->delete();

        $this->assertSoftDeleted($product);

        $log = StockLog::query()->sole();
        $this->assertSame($product->id, $log->product->id);
        $this->assertSame('Archived Beans', $log->product->name);
        $this->assertSame('BEV-001', $log->product->sku);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.store'), [
                'sku' => 'bev-001',
                'name' => 'Replacement Beans',
                'unit' => 'pcs',
                'min_stock' => 1,
            ])
            ->assertSessionHasNoErrors();

        $replacement = Product::query()->where('name', 'Replacement Beans')->sole();
        $this->assertSame('BEV-001', $replacement->sku);
    }

    public function test_product_can_be_updated_to_an_archived_products_sku(): void
    {
        $user = User::factory()->create();
        Product::factory()->create(['sku' => 'OLD-001'])->delete();
        $product = Product::factory()->create(['sku' => 'NEW-001']);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('products.update', $product), [
                '_method' => 'put',
                'sku' => 'old-001',
                'name' => $product->name,
                'unit' => $product->unit,
                'min_stock' => $product->min_stock,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame('OLD-001', $product->fresh()->sku);
    }
}
