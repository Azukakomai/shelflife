<?php

namespace App\Http\Controllers;

use App\Http\Requests\StockLogFilterRequest;
use App\Models\StockLog;
use App\Support\InventoryCache;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StockLogController extends Controller
{
    public function __construct(
        private readonly InventoryCache $cache,
    ) {}

    /**
     * Display the filterable stock history.
     */
    public function index(StockLogFilterRequest $request): Response
    {
        Gate::authorize('viewAny', StockLog::class);

        $filters = $request->validated();

        $logs = StockLog::query()
            ->with(['product:id,name,sku,unit', 'user:id,name'])
            ->filter($filters)
            ->latest('created_at')
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('StockLogs/Index', [
            'logs' => $logs,
            'products' => $this->cache->productOptions(),
            'filters' => [
                'product_id' => isset($filters['product_id']) ? (int) $filters['product_id'] : null,
                'type' => $filters['type'] ?? null,
                'date_from' => $filters['date_from'] ?? null,
                'date_to' => $filters['date_to'] ?? null,
            ],
        ]);
    }

    /**
     * Stream the filtered stock history as a CSV download.
     */
    public function export(StockLogFilterRequest $request): StreamedResponse
    {
        Gate::authorize('viewAny', StockLog::class);

        $filters = $request->validated();

        $logs = StockLog::query()
            ->with(['product:id,name,sku,unit', 'user:id,name'])
            ->filter($filters)
            ->latest('created_at')
            ->latest('id');

        $filename = 'stock-logs-'.now()->format('Y-m-d-His').'.csv';

        return response()->streamDownload(function () use ($logs): void {
            $handle = fopen('php://output', 'wb');

            // UTF-8 byte order mark so spreadsheet applications detect the encoding.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['Date', 'Product', 'SKU', 'Unit', 'Type', 'Quantity', 'Stock After', 'User', 'Notes'], ',', '"', '');

            foreach ($logs->lazy(500) as $log) {
                fputcsv($handle, [
                    $log->created_at->format('Y-m-d H:i:s'),
                    $log->product->name,
                    $log->product->sku,
                    $log->product->unit,
                    $log->type,
                    $log->quantity,
                    $log->stock_after,
                    $log->user->name,
                    $log->notes ?? '',
                ], ',', '"', '');
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
