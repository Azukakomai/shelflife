<?php

namespace App\Policies;

use App\Models\StockLog;
use App\Models\User;

class StockLogPolicy
{
    /**
     * Determine whether the user can view the stock history.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view a stock log entry.
     */
    public function view(User $user, StockLog $stockLog): bool
    {
        return true;
    }
}
