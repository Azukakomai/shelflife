<?php

namespace App\Http\Controllers;

use App\Support\InventoryCache;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Show the inventory dashboard.
     */
    public function __invoke(InventoryCache $cache): Response
    {
        return Inertia::render('Dashboard', $cache->dashboardData());
    }
}
