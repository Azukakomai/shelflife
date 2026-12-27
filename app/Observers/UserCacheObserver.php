<?php

namespace App\Observers;

use App\Models\User;
use App\Support\InventoryCache;

class UserCacheObserver
{
    public function __construct(
        private readonly InventoryCache $cache,
    ) {}

    /**
     * Synchronize dashboard recent log author names when a user's name changes.
     */
    public function updated(User $user): void
    {
        if ($user->wasChanged('name')) {
            $this->cache->syncDashboard();
        }
    }

    /**
     * Synchronize dashboard cache if a user is deleted.
     */
    public function deleted(User $user): void
    {
        $this->cache->syncDashboard();
    }
}
