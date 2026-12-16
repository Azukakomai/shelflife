<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockLog;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Show the inventory dashboard.
     */
    public function __invoke(): Response
    {
        $lowStockProducts = Product::query()
            ->with('category:id,name')
            ->lowStock()
            ->orderBy('stock')
            ->orderBy('name')
            ->orderBy('id')
            ->get();

        $recentLogs = StockLog::query()
            ->with(['product:id,name,sku,unit', 'user:id,name'])
            ->latest('created_at')
            ->latest('id')
            ->limit(10)
            ->get();

        return Inertia::render('Dashboard', [
            'summary' => [
                'totalProducts' => Product::query()->count(),
                'totalStockUnits' => (int) Product::query()->sum('stock'),
                'lowStockCount' => $lowStockProducts->count(),
            ],
            'lowStockProducts' => $lowStockProducts,
            'recentLogs' => $recentLogs,
        ]);
    }
}
