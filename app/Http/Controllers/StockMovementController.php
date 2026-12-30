<?php

namespace App\Http\Controllers;

use App\Actions\RecordStockMovement;
use App\Http\Requests\StockMovementRequest;
use App\Models\Product;
use App\Models\StockLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class StockMovementController extends Controller
{
    /**
     * Record a stock in/out movement for the given product.
     */
    public function store(
        StockMovementRequest $request,
        Product $product,
        RecordStockMovement $recordStockMovement,
    ): RedirectResponse {
        Gate::authorize('recordStock', $product);

        $data = $request->validated();

        $log = $recordStockMovement->handle(
            product: $product,
            type: $data['type'],
            quantity: (int) $data['quantity'],
            user: $request->user(),
            notes: $data['notes'] ?? null,
        );

        $verb = $log->type === StockLog::TYPE_IN ? 'Added' : 'Removed';

        return back()->with(
            'success',
            "{$verb} {$log->quantity} {$log->product->unit} of {$log->product->name}. New stock: {$log->stock_after}."
        );
    }
}
