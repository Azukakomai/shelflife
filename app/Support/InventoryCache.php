<?php

namespace App\Support;

use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\StockLog;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class InventoryCache
{
    private const FLEXIBLE_CREATED_PREFIX = 'illuminate:cache:flexible:created:';

    private const VERSION_DASHBOARD = 'inventory:ver:dashboard';

    private const VERSION_CATALOG = 'inventory:ver:catalog';

    private const VERSION_SETTINGS = 'inventory:ver:settings';

    private const VERSION_USERS = 'inventory:ver:users';

    /**
     * Fresh and maximum-stale TTLs in seconds: [fresh, stale].
     */
    private const TTL_DASHBOARD = [60, 300];

    private const TTL_COUNTS = [60, 300];

    private const TTL_CATALOG = [300, 900];

    private const TTL_SETTINGS = [300, 1800];

    private const TTL_USERS = [300, 900];

    /**
     * Get the cached dashboard summary, charts, low-stock items, and recent logs.
     *
     * @return array{
     *     summary: array{
     *         totalProducts: int,
     *         totalStockUnits: int,
     *         lowStockCount: int,
     *         categoryCount: int,
     *         totalStockValue: float,
     *     },
     *     health: array{healthy: int, low: int, out: int},
     *     categoryStock: array<int, array{name: string, stock: int}>,
     *     movementTrend: array<int, array{label: string, date: string, in: int, out: int}>,
     *     lowStockProducts: array<int, array<string, mixed>>,
     *     recentLogs: array<int, array<string, mixed>>,
     * }
     */
    public function dashboardData(): array
    {
        $key = $this->dashboardKey(now()->toDateString());

        return Cache::memo()->flexible($key, self::TTL_DASHBOARD, function (): array {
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

            return [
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
                'lowStockProducts' => $lowStockProducts->toArray(),
                'recentLogs' => $recentLogs->toArray(),
            ];
        });
    }

    /**
     * Get the cached categories list with product counts.
     *
     * @return array<int, array<string, mixed>>
     */
    public function categoriesWithCounts(): array
    {
        return Cache::memo()->flexible($this->categoriesKey(), self::TTL_CATALOG, function (): array {
            return Category::query()
                ->withCount('products')
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray();
        });
    }

    /**
     * Get the cached units list with product counts.
     *
     * @return array<int, array<string, mixed>>
     */
    public function unitsWithCounts(): array
    {
        return Cache::memo()->flexible($this->unitsKey(), self::TTL_CATALOG, function (): array {
            return Unit::query()
                ->withCount('products')
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray();
        });
    }

    /**
     * Get the cached product options for the stock log filter dropdown.
     *
     * @return array<int, array<string, mixed>>
     */
    public function productOptions(): array
    {
        return Cache::memo()->flexible($this->productOptionsKey(), self::TTL_CATALOG, function (): array {
            return Product::query()
                ->orderBy('name')
                ->orderBy('id')
                ->get(['id', 'name', 'sku'])
                ->toArray();
        });
    }

    /**
     * Get the cached count of low-stock products.
     */
    public function lowStockCount(): int
    {
        return (int) Cache::memo()->flexible($this->lowStockCountKey(), self::TTL_COUNTS, function (): int {
            return Product::query()->lowStock()->count();
        });
    }

    /**
     * Get the cached store-wide price unit ($ or IDR).
     */
    public function priceUnit(): string
    {
        $value = Cache::memo()->flexible($this->priceUnitKey(), self::TTL_SETTINGS, function (): string {
            $stored = Setting::query()
                ->where('key', 'price_unit')
                ->value('value');

            return in_array($stored, Setting::PRICE_UNITS, true)
                ? $stored
                : Setting::PRICE_UNIT_USD;
        });

        return in_array($value, Setting::PRICE_UNITS, true)
            ? $value
            : Setting::PRICE_UNIT_USD;
    }

    /**
     * Get the cached list of users for selects and reference displays.
     *
     * @return array<int, array<string, mixed>>
     */
    public function users(): array
    {
        return Cache::memo()->flexible($this->usersKey(), self::TTL_USERS, function (): array {
            return User::query()
                ->orderBy('name')
                ->orderBy('id')
                ->get(['id', 'name', 'email', 'role'])
                ->toArray();
        });
    }

    /**
     * Synchronize dashboard cache after a database mutation.
     */
    public function syncDashboard(): void
    {
        $this->invalidateDashboard();

        DB::afterCommit(function (): void {
            $this->invalidateDashboard();
        });
    }

    /**
     * Synchronize catalog and dashboard caches after a database mutation.
     */
    public function syncCatalog(): void
    {
        $this->invalidateCatalog();

        DB::afterCommit(function (): void {
            $this->invalidateCatalog();
        });
    }

    /**
     * Synchronize settings cache after a database mutation.
     */
    public function syncSettings(): void
    {
        $this->invalidateSettings();

        DB::afterCommit(function (): void {
            $this->invalidateSettings();
        });
    }

    /**
     * Synchronize users and dashboard caches after a database mutation.
     */
    public function syncUsers(): void
    {
        $this->invalidateUsers();

        DB::afterCommit(function (): void {
            $this->invalidateUsers();
        });
    }

    /**
     * Immediately invalidate dashboard cache keys and bump their version.
     */
    public function invalidateDashboard(): void
    {
        $this->forgetFlexibleKey($this->dashboardKey(now()->toDateString()));
        $this->bumpVersion(self::VERSION_DASHBOARD);
    }

    /**
     * Immediately invalidate catalog and dashboard cache keys and bump versions.
     */
    public function invalidateCatalog(): void
    {
        $this->forgetFlexibleKey($this->categoriesKey());
        $this->forgetFlexibleKey($this->unitsKey());
        $this->forgetFlexibleKey($this->productOptionsKey());
        $this->forgetFlexibleKey($this->lowStockCountKey());
        $this->bumpVersion(self::VERSION_CATALOG);

        $this->invalidateDashboard();
    }

    /**
     * Immediately invalidate settings cache keys and bump their version.
     */
    public function invalidateSettings(): void
    {
        $this->forgetFlexibleKey($this->priceUnitKey());
        $this->bumpVersion(self::VERSION_SETTINGS);
    }

    /**
     * Immediately invalidate users and dashboard cache keys and bump their versions.
     */
    public function invalidateUsers(): void
    {
        $this->forgetFlexibleKey($this->usersKey());
        $this->bumpVersion(self::VERSION_USERS);

        $this->invalidateDashboard();
    }

    /**
     * Invalidate all inventory caches and optionally warm them from the database.
     */
    public function resync(bool $warm = false): void
    {
        $this->invalidateCatalog();
        $this->invalidateSettings();
        $this->invalidateUsers();

        if ($warm) {
            $this->priceUnit();
            $this->lowStockCount();
            $this->categoriesWithCounts();
            $this->unitsWithCounts();
            $this->productOptions();
            $this->users();
            $this->dashboardData();
        }
    }

    /**
     * Current version number for a cache domain.
     */
    public function version(string $versionKey): int
    {
        $version = Cache::memo()->get($versionKey);

        if (is_numeric($version) && (int) $version >= 1) {
            return (int) $version;
        }

        Cache::memo()->forever($versionKey, 1);

        return 1;
    }

    private function bumpVersion(string $versionKey): int
    {
        $this->version($versionKey);

        $next = Cache::memo()->increment($versionKey);

        if (! is_int($next) || $next < 1) {
            $next = $this->version($versionKey) + 1;
            Cache::memo()->forever($versionKey, $next);
        }

        return $next;
    }

    private function forgetFlexibleKey(string $key): void
    {
        Cache::memo()->forget($key);
        Cache::memo()->forget(self::FLEXIBLE_CREATED_PREFIX.$key);
    }

    private function dashboardKey(?string $date = null): string
    {
        $version = $this->version(self::VERSION_DASHBOARD);

        return sprintf('inventory:dashboard:v%d:%s', $version, $date ?? now()->toDateString());
    }

    private function categoriesKey(): string
    {
        return sprintf('inventory:categories:v%d', $this->version(self::VERSION_CATALOG));
    }

    private function unitsKey(): string
    {
        return sprintf('inventory:units:v%d', $this->version(self::VERSION_CATALOG));
    }

    private function productOptionsKey(): string
    {
        return sprintf('inventory:product_options:v%d', $this->version(self::VERSION_CATALOG));
    }

    private function lowStockCountKey(): string
    {
        return sprintf('inventory:low_stock_count:v%d', $this->version(self::VERSION_CATALOG));
    }

    private function priceUnitKey(): string
    {
        return sprintf('inventory:price_unit:v%d', $this->version(self::VERSION_SETTINGS));
    }

    private function usersKey(): string
    {
        return sprintf('inventory:users:v%d', $this->version(self::VERSION_USERS));
    }
}
