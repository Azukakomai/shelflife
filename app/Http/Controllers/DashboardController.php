<?php

namespace App\Http\Controllers;

use App\Models\Category;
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

        $today = now()->startOfDay();

        $weekLogs = StockLog::query()
            ->where('created_at', '>=', $today->copy()->subDays(6))
            ->get(['type', 'quantity', 'created_at']);

        $movementTrend = collect(range(6, 0))
            ->map(function (int $daysAgo) use ($weekLogs, $today): array {
                $date = $today->copy()->subDays($daysAgo);
                $dayLogs = $weekLogs->filter(
                    fn (StockLog $log): bool => $log->created_at->isSameDay($date),
                );

                return [
                    'label' => $date->format('D'),
                    'date' => $date->format('Y-m-d'),
                    'in' => (int) $dayLogs->where('type', StockLog::TYPE_IN)->sum('quantity'),
                    'out' => (int) $dayLogs->where('type', StockLog::TYPE_OUT)->sum('quantity'),
                ];
            })
            ->values()
            ->all();

        $categoryStock = Product::query()
            ->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->selectRaw("COALESCE(categories.name, 'Uncategorized') as name, SUM(products.stock) as total_stock")
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total_stock')
            ->orderByRaw("COALESCE(categories.name, 'Uncategorized') asc")
            ->limit(6)
            ->get()
            ->map(fn (Product $row): array => [
                'name' => (string) $row->getAttribute('name'),
                'stock' => (int) $row->getAttribute('total_stock'),
            ])
            ->values()
            ->all();

        $health = [
            'healthy' => Product::query()->whereColumn('stock', '>', 'min_stock')->count(),
            'low' => Product::query()
                ->whereColumn('stock', '<=', 'min_stock')
                ->where('stock', '>', 0)
                ->count(),
            'out' => Product::query()->where('stock', 0)->count(),
        ];

        return Inertia::render('Dashboard', [
            'summary' => [
                'totalProducts' => Product::query()->count(),
                'totalStockUnits' => (int) Product::query()->sum('stock'),
                'lowStockCount' => $lowStockProducts->count(),
                'categoryCount' => Category::query()->count(),
                'totalStockValue' => round((float) Product::query()
                    ->selectRaw('COALESCE(SUM(stock * price), 0) as value')
                    ->value('value'), 2),
            ],
            'health' => $health,
            'categoryStock' => $categoryStock,
            'movementTrend' => $movementTrend,
            'lowStockProducts' => $lowStockProducts,
            'recentLogs' => $recentLogs,
        ]);
    }
}
