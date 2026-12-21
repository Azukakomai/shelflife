import { Product } from '@/types';

export default function StockBadge({
    product,
}: {
    product: Pick<Product, 'stock' | 'min_stock' | 'unit'>;
}) {
    const isLow = product.stock <= product.min_stock;
    const isOut = product.stock === 0;

    return (
        <span
            title={`Minimum stock: ${product.min_stock} ${product.unit}`}
            className={
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ' +
                (isOut
                    ? 'bg-rose-50 text-rose-700 ring-rose-600/20'
                    : isLow
                      ? 'bg-amber-50 text-amber-700 ring-amber-600/20'
                      : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20')
            }
        >
            <span
                className={
                    'h-1.5 w-1.5 rounded-full ' +
                    (isOut
                        ? 'bg-rose-500'
                        : isLow
                          ? 'bg-amber-500'
                          : 'bg-emerald-500')
                }
                aria-hidden="true"
            />
            <span className="tabular-nums">
                {product.stock.toLocaleString()} {product.unit}
            </span>
            {isOut && <span>Out</span>}
            {!isOut && isLow && <span>Low</span>}
        </span>
    );
}
