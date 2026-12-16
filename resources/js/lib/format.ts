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
