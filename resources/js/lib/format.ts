import { PriceUnit } from '@/types';

/**
 * Format an ISO date string in the application's timezone (APP_TIMEZONE).
 */
export function formatDateTime(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(new Date(value));
}

/**
 * Format a stock quantity change with an explicit sign, e.g. +12 or −4.
 */
export function formatSignedQuantity(
    type: 'in' | 'out',
    quantity: number,
): string {
    return `${type === 'in' ? '+' : '−'}${quantity.toLocaleString()}`;
}

/**
 * Format a monetary value using the store-wide price unit ($ or IDR).
 */
export function formatPrice(
    value: string | number | null | undefined,
    priceUnit: PriceUnit,
): string {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    const amount = typeof value === 'number' ? value : Number(value);

    if (Number.isNaN(amount)) {
        return '—';
    }

    if (priceUnit === 'IDR') {
        const formatted = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
            maximumFractionDigits: 2,
        }).format(amount);

        return `IDR ${formatted}`;
    }

    const formatted = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);

    return `$${formatted}`;
}
