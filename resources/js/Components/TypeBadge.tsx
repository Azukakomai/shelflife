import { StockLogType } from '@/types';

export default function TypeBadge({ type }: { type: StockLogType }) {
    const isIn = type === 'in';

    return (
        <span
            className={
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ' +
                (isIn
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15'
                    : 'bg-rose-50 text-rose-700 ring-rose-600/15')
            }
        >
            <span
                className={
                    'h-1.5 w-1.5 rounded-full ' +
                    (isIn ? 'bg-emerald-500' : 'bg-rose-500')
                }
                aria-hidden="true"
            />
            {isIn ? 'Stock In' : 'Stock Out'}
        </span>
    );
}
