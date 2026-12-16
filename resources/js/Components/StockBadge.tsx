import { Product } from '@/types';

export default function StockBadge({
    product,
}: {
    product: Pick<Product, 'stock' | 'min_stock' | 'unit'>;
}) {
    const isLow = product.stock <= product.min_stock;

    return (
        <span
            title={`Minimum stock: ${product.min_stock} ${product.unit}`}
            className={
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ' +
                (isLow
                    ? 'bg-red-100 text-red-700 ring-red-600/20'
                    : 'bg-gray-100 text-gray-700 ring-gray-500/20')
            }
        >
            {isLow && (
                <span
                    className="h-1.5 w-1.5 rounded-full bg-red-500"
                    aria-hidden="true"
                />
            )}
            <span className="tabular-nums">
                {product.stock.toLocaleString()} {product.unit}
            </span>
            {isLow && <span>Low</span>}
        </span>
    );
}
