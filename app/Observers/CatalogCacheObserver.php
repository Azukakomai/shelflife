<?php

namespace App\Observers;

use App\Support\InventoryCache;
use Illuminate\Database\Eloquent\Model;

class CatalogCacheObserver
{
    public function __construct(
        private readonly InventoryCache $cache,
    ) {}

    /**
     * Synchronize catalog and dashboard caches when a catalog model is saved.
     */
    public function saved(Model $model): void
    {
        $this->cache->syncCatalog();
    }

    /**
     * Synchronize catalog and dashboard caches when a catalog model is deleted.
     */
    public function deleted(Model $model): void
    {
        $this->cache->syncCatalog();
    }
}
