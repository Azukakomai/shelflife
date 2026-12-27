<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\StockLog;
use App\Models\Unit;
use App\Models\User;
use App\Observers\CatalogCacheObserver;
use App\Observers\SettingCacheObserver;
use App\Observers\StockLogCacheObserver;
use App\Observers\UserCacheObserver;
use App\Support\InventoryCache;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(InventoryCache::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        Product::observe(CatalogCacheObserver::class);
        Category::observe(CatalogCacheObserver::class);
        Unit::observe(CatalogCacheObserver::class);
        StockLog::observe(StockLogCacheObserver::class);
        Setting::observe(SettingCacheObserver::class);
        User::observe(UserCacheObserver::class);
    }
}
