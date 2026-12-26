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
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold ' +
                (isOut
                    ? 'bg-[#fdd1da] text-[#f80031]'
                    : isLow
                      ? 'bg-[#fee6e0] text-[#fb6340]'
                      : 'bg-[#b0eed3]/70 text-[#1aae6f]')
            }
        >
            <span
                className={
                    'h-1.5 w-1.5 rounded-full ' +
                    (isOut
                        ? 'bg-[#f5365c]'
                        : isLow
                          ? 'bg-[#fb6340]'
                          : 'bg-[#2dce89]')
                }
                aria-hidden="true"
            />
            <span className="tabular-nums">
                {product.stock.toLocaleString()} {product.unit}
            </span>
            {isOut && <span className="uppercase">Out</span>}
            {!isOut && isLow && <span className="uppercase">Low</span>}
        </span>
    );
}
