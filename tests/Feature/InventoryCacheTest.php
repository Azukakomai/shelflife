<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\StockLog;
use App\Models\Unit;
use App\Models\User;
use App\Support\InventoryCache;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Defer\DeferredCallbackCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class InventoryCacheTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Simulate a new request by discarding request-scoped memoized cache wrappers.
     */
    private function freshRequest(): void
    {
        $this->app->forgetScopedInstances();
    }

    public function test_catalog_cache_serves_cached_data_until_it_is_invalidated(): void
    {
        $category = Category::factory()->create(['name' => 'Beverages']);
        Product::factory()->for($category)->create([
            'name' => 'Espresso Beans',
            'sku' => 'BEV-001',
            'unit' => 'pcs',
        ]);

        $cache = app(InventoryCache::class);

        $this->assertSame('Beverages', $cache->categoriesWithCounts()[0]['name']);

        // Bypass Eloquent observers to simulate data changing behind the cache's back.
        DB::table('categories')->where('id', $category->id)->update(['name' => 'Changed In DB']);

        $this->freshRequest();
        $cache = app(InventoryCache::class);

        DB::enableQueryLog();
        $cachedCategories = $cache->categoriesWithCounts();
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertSame([], $queries, 'A warm cache entry should be served without querying the database.');
        $this->assertSame('Beverages', $cachedCategories[0]['name']);

        $cache->invalidateCatalog();

        $this->assertSame('Changed In DB', $cache->categoriesWithCounts()[0]['name']);
        $this->assertSame('Changed In DB', $category->fresh()->name);
    }

    public function test_model_observers_invalidate_catalog_and_dashboard_caches(): void
    {
        $this->travelTo('2026-12-16 12:00:00');

        $user = User::factory()->create(['name' => 'Original User']);
        $category = Category::factory()->create(['name' => 'Snacks']);
        $unit = Unit::factory()->create(['name' => 'bottle']);
        $product = Product::factory()->for($category)->create([
            'name' => 'Chips',
            'sku' => 'SNK-001',
            'unit' => $unit->name,
            'stock' => 20,
            'min_stock' => 5,
        ]);

        $cache = app(InventoryCache::class);

        // Warm the relevant cache entries.
        $this->assertSame(0, $cache->lowStockCount());
        $this->assertCount(1, $cache->categoriesWithCounts());
        $this->assertContains($unit->name, array_column($cache->unitsWithCounts(), 'name'));
        $this->assertCount(1, $cache->productOptions());
        $this->assertSame(1, $cache->dashboardData()['summary']['totalProducts']);

        $product->update(['stock' => 2, 'name' => 'Spicy Chips']);

        $this->assertSame(1, $cache->lowStockCount());
        $this->assertSame('Spicy Chips', $cache->productOptions()[0]['name']);
        $dashboard = $cache->dashboardData();
        $this->assertSame(1, $dashboard['summary']['lowStockCount']);
        $this->assertSame('Spicy Chips', $dashboard['lowStockProducts'][0]['name']);

        $category->update(['name' => 'Crisps']);

        $this->assertSame('Crisps', $cache->categoriesWithCounts()[0]['name']);
        $this->assertSame('Crisps', $cache->dashboardData()['categoryStock'][0]['name']);

        $unit->update(['name' => 'carton']);

        $this->assertContains('carton', array_column($cache->unitsWithCounts(), 'name'));

        StockLog::factory()->for($product)->for($user)->create([
            'type' => StockLog::TYPE_IN,
            'quantity' => 5,
            'stock_after' => 7,
            'created_at' => now(),
        ]);

        $dashboard = $cache->dashboardData();
        $this->assertCount(1, $dashboard['recentLogs']);
        $this->assertSame('Original User', $dashboard['recentLogs'][0]['user']['name']);

        $user->update(['name' => 'Renamed User']);

        $this->assertSame('Renamed User', $cache->dashboardData()['recentLogs'][0]['user']['name']);

        $throwaway = Product::factory()->for($category)->create([
            'name' => 'Throwaway',
            'sku' => 'SNK-002',
            'unit' => 'carton',
        ]);

        $this->assertCount(2, $cache->productOptions());

        $throwaway->delete();

        $this->assertCount(1, $cache->productOptions());
        $this->assertSame(1, $cache->dashboardData()['summary']['totalProducts']);
    }

    public function test_setting_changes_invalidate_the_cached_price_unit(): void
    {
        $cache = app(InventoryCache::class);

        $this->assertSame('$', $cache->priceUnit());
        $this->assertSame('$', Setting::priceUnit());

        Setting::setPriceUnit(Setting::PRICE_UNIT_IDR);

        $this->assertSame('IDR', $cache->priceUnit());
        $this->assertSame('IDR', Setting::priceUnit());
    }

    public function test_stale_entries_are_served_and_refreshed_after_the_fresh_ttl(): void
    {
        $this->travelTo('2026-12-16 12:00:00');

        $product = Product::factory()->create(['stock' => 2, 'min_stock' => 5]);

        $cache = app(InventoryCache::class);
        $this->assertSame(1, $cache->lowStockCount());

        // Bypass the observer so only the flexible cache TTL can refresh the entry.
        DB::table('products')->where('id', $product->id)->update(['stock' => 20]);

        // lowStockCount has [fresh, stale] TTLs of [60, 300] seconds.
        $this->travel(2)->minutes();
        $this->freshRequest();

        $cache = app(InventoryCache::class);

        $this->assertSame(1, $cache->lowStockCount(), 'The stale value should be served once the fresh TTL expires.');

        app(DeferredCallbackCollection::class)->invoke();

        $this->assertSame(0, $cache->lowStockCount(), 'The deferred refresh should update the cached value.');
    }

    public function test_inventory_cache_uses_the_configured_database_store(): void
    {
        config(['cache.default' => 'database']);
        $this->freshRequest();
        Cache::store('database')->flush();

        $category = Category::factory()->create(['name' => 'Beverages']);
        Product::factory()->for($category)->create(['unit' => 'pcs']);

        $cache = app(InventoryCache::class);

        $this->assertSame('Beverages', $cache->categoriesWithCounts()[0]['name']);
        $this->assertTrue(
            DB::table('cache')->where('key', 'like', '%inventory:categories:v%')->exists(),
            'Inventory cache entries should be stored in the cache table.',
        );

        DB::table('categories')->where('id', $category->id)->update(['name' => 'Cold Drinks']);

        $this->freshRequest();
        $cache = app(InventoryCache::class);

        $this->assertSame('Beverages', $cache->categoriesWithCounts()[0]['name']);

        $cache->invalidateCatalog();

        $this->assertSame('Cold Drinks', $cache->categoriesWithCounts()[0]['name']);
    }

    public function test_inventory_cache_sync_command_invalidates_and_warms_caches(): void
    {
        $this->travelTo('2026-12-16 12:00:00');

        $category = Category::factory()->create(['name' => 'Beverages']);
        Product::factory()->for($category)->create([
            'unit' => 'pcs',
            'stock' => 2,
            'min_stock' => 5,
        ]);

        $cache = app(InventoryCache::class);
        $cache->categoriesWithCounts();
        $cache->lowStockCount();

        DB::table('categories')->where('id', $category->id)->update(['name' => 'Cold Drinks']);
        DB::table('products')->update(['min_stock' => 1]);

        $this->artisan('inventory:cache-sync')
            ->expectsOutput('Inventory cache invalidated.')
            ->assertSuccessful();

        $this->assertSame('Cold Drinks', $cache->categoriesWithCounts()[0]['name']);
        $this->assertSame(0, $cache->lowStockCount());

        DB::table('categories')->where('id', $category->id)->update(['name' => 'Frozen']);

        $this->artisan('inventory:cache-sync', ['--warm' => true])
            ->expectsOutput('Inventory cache invalidated and warmed.')
            ->assertSuccessful();

        $this->freshRequest();
        $cache = app(InventoryCache::class);

        DB::enableQueryLog();
        $categories = $cache->categoriesWithCounts();
        $lowStockCount = $cache->lowStockCount();
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertSame([], $queries, 'The --warm option should rebuild cache entries before the next request.');
        $this->assertSame('Frozen', $categories[0]['name']);
        $this->assertSame(0, $lowStockCount);
    }
}
