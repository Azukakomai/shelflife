<?php

namespace App\Policies;

use App\Models\Setting;
use App\Models\User;

class SettingPolicy
{
    /**
     * Determine whether the user can view settings.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view a setting.
     */
    public function view(User $user, Setting $setting): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update store settings.
     */
    public function update(User $user, ?Setting $setting = null): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can update the store-wide price unit.
     */
    public function updatePriceUnit(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can delete store settings.
     */
    public function delete(User $user, Setting $setting): bool
    {
        return $user->isAdmin();
    }
}
