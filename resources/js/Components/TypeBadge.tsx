import { StockLogType } from '@/types';

export default function TypeBadge({ type }: { type: StockLogType }) {
    const isIn = type === 'in';

    return (
        <span
            className={
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ' +
                (isIn
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                    : 'bg-rose-50 text-rose-700 ring-rose-600/20')
            }
        >
            <svg
                className="h-3 w-3"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                {isIn ? (
                    <path d="M6 10V2M2.5 5.5L6 2l3.5 3.5" />
                ) : (
                    <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" />
                )}
            </svg>
            {isIn ? 'Stock In' : 'Stock Out'}
        </span>
    );
}
