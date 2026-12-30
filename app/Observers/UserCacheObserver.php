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
     * Synchronize the users cache when a user is created.
     */
    public function created(User $user): void
    {
        $this->cache->syncUsers();
    }

    /**
     * Synchronize users and dashboard caches when cached user attributes change.
     */
    public function updated(User $user): void
    {
        if ($user->wasChanged('name') || $user->wasChanged('email') || $user->wasChanged('role')) {
            $this->cache->syncUsers();
        }
    }

    /**
     * Synchronize users and dashboard caches if a user is deleted.
     */
    public function deleted(User $user): void
    {
        $this->cache->syncUsers();
    }
}
