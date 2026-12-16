<?php

namespace App\Actions;

use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RecordStockMovement
{
    /**
     * Atomically apply a stock in/out movement and append it to the stock log.
     *
     * @throws ValidationException When the type or quantity is invalid or stock is insufficient.
     */
    public function handle(
        Product $product,
        string $type,
        int $quantity,
        User $user,
        ?string $notes = null,
        ?CarbonInterface $occurredAt = null,
    ): StockLog {
        if (! in_array($type, [StockLog::TYPE_IN, StockLog::TYPE_OUT], true)) {
            throw ValidationException::withMessages([
                'type' => 'The movement type must be either in or out.',
            ]);
        }

        if ($quantity < 1) {
            throw ValidationException::withMessages([
                'quantity' => 'The quantity must be at least 1.',
            ]);
        }

        return DB::transaction(function () use ($product, $type, $quantity, $user, $notes, $occurredAt): StockLog {
            $lockedProduct = Product::query()
                ->whereKey($product->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($type === StockLog::TYPE_OUT && $lockedProduct->stock < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Insufficient stock: only {$lockedProduct->stock} {$lockedProduct->unit} of {$lockedProduct->name} available.",
                ]);
            }

            $lockedProduct->stock += $type === StockLog::TYPE_IN ? $quantity : -$quantity;
            $lockedProduct->save();

            return $lockedProduct->stockLogs()->create([
                'user_id' => $user->getKey(),
                'type' => $type,
                'quantity' => $quantity,
                'stock_after' => $lockedProduct->stock,
                'notes' => $notes,
                'created_at' => $occurredAt ?? now(),
            ]);
        });
    }
}
