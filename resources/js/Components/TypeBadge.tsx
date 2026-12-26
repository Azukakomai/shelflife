import { StockLogType } from '@/types';

export default function TypeBadge({ type }: { type: StockLogType }) {
    const isIn = type === 'in';

    return (
        <span
            className={
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold ' +
                (isIn
                    ? 'bg-[#b0eed3]/70 text-[#1aae6f]'
                    : 'bg-[#fdd1da] text-[#f80031]')
            }
        >
            <span
                className={
                    'h-1.5 w-1.5 rounded-full ' +
                    (isIn ? 'bg-[#2dce89]' : 'bg-[#f5365c]')
                }
                aria-hidden="true"
            />
            {isIn ? 'Stock In' : 'Stock Out'}
        </span>
    );
}
