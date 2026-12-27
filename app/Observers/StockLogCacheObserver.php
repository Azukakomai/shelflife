<?php

namespace App\Observers;

use App\Models\StockLog;
use App\Support\InventoryCache;

class StockLogCacheObserver
{
    public function __construct(
        private readonly InventoryCache $cache,
    ) {}

    /**
     * Synchronize dashboard cache when a stock log is saved.
     */
    public function saved(StockLog $stockLog): void
    {
        $this->cache->syncDashboard();
    }

    /**
     * Synchronize dashboard cache when a stock log is deleted.
     */
    public function deleted(StockLog $stockLog): void
    {
        $this->cache->syncDashboard();
    }
}
