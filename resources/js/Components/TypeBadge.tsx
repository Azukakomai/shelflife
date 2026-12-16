import { StockLogType } from '@/types';

export default function TypeBadge({ type }: { type: StockLogType }) {
    const isIn = type === 'in';

    return (
        <span
            className={
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ring-1 ring-inset ' +
                (isIn
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                    : 'bg-rose-50 text-rose-700 ring-rose-600/20')
            }
        >
            {isIn ? 'Stock In' : 'Stock Out'}
        </span>
    );
}
