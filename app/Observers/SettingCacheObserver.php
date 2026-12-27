<?php

namespace App\Observers;

use App\Models\Setting;
use App\Support\InventoryCache;

class SettingCacheObserver
{
    public function __construct(
        private readonly InventoryCache $cache,
    ) {}

    /**
     * Synchronize settings cache when a setting is saved.
     */
    public function saved(Setting $setting): void
    {
        $this->cache->syncSettings();
    }

    /**
     * Synchronize settings cache when a setting is deleted.
     */
    public function deleted(Setting $setting): void
    {
        $this->cache->syncSettings();
    }
}
