<?php

namespace App\Policies;

use App\Models\Unit;
use App\Models\User;

class UnitPolicy
{
    /**
     * Determine whether the user can view units.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view a unit.
     */
    public function view(User $user, Unit $unit): bool
    {
        return true;
    }

    /**
     * Determine whether the user can create units.
     */
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can update a unit.
     */
    public function update(User $user, Unit $unit): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can delete a unit.
     */
    public function delete(User $user, Unit $unit): bool
    {
        return $user->isAdmin();
    }
}
