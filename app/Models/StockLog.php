<?php

namespace App\Models;

use Carbon\Carbon;
use Database\Factories\StockLogFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['product_id', 'user_id', 'type', 'quantity', 'stock_after', 'notes', 'created_at'])]
class StockLog extends Model
{
    /** @use HasFactory<StockLogFactory> */
    use HasFactory;

    public const TYPE_IN = 'in';

    public const TYPE_OUT = 'out';

    /**
     * Disable the "updated at" timestamp, logs are write-once rows.
     */
    public const UPDATED_AT = null;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'stock_after' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    /**
     * Get the product the log belongs to.
     *
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    /**
     * Get the user who recorded the log.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope a query to the given history filters.
     *
     * @param  array{product_id?: int|string|null, type?: string|null, date_from?: string|null, date_to?: string|null}  $filters
     */
    #[Scope]
    protected function filter(Builder $query, array $filters): void
    {
        $query
            ->when(
                $filters['product_id'] ?? null,
                fn (Builder $query, int|string $productId) => $query->where('product_id', $productId),
            )
            ->when(
                $filters['type'] ?? null,
                fn (Builder $query, string $type) => $query->where('type', $type),
            )
            ->when(
                $filters['date_from'] ?? null,
                fn (Builder $query, string $date) => $query->where('created_at', '>=', Carbon::parse($date)->startOfDay()),
            )
            ->when(
                $filters['date_to'] ?? null,
                fn (Builder $query, string $date) => $query->where('created_at', '<=', Carbon::parse($date)->endOfDay()),
            );
    }
}
