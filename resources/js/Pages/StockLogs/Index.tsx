import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Pagination from '@/Components/Pagination';
import ProductThumbnail from '@/Components/ProductThumbnail';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import TypeBadge from '@/Components/TypeBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateTime, formatSignedQuantity } from '@/lib/format';
import { PageProps, Paginator, StockLog } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

type Filters = {
    product_id: number | null;
    type: 'in' | 'out' | null;
    date_from: string | null;
    date_to: string | null;
};

type ProductOption = { id: number; name: string; sku: string };

const selectClass =
    'mt-1 block w-full rounded-lg border-gray-200 py-2 pl-3 pr-8 text-sm text-ink shadow-sm focus:border-brand-500 focus:ring-brand-500';

function buildQuery(filters: Record<string, string | number | null>): string {
    const search = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value !== null && value !== '') {
            search.set(key, String(value));
        }
    });

    const query = search.toString();

    return query === '' ? '' : `?${query}`;
}

export default function Index({
    logs,
    products,
    filters,
}: PageProps<{
    logs: Paginator<StockLog>;
    products: ProductOption[];
    filters: Filters;
}>) {
    const { timezone } = usePage().props;

    const [form, setForm] = useState({
        product_id: filters.product_id !== null ? String(filters.product_id) : '',
        type: filters.type ?? '',
        date_from: filters.date_from ?? '',
        date_to: filters.date_to ?? '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const productNames = new Map(
        products.map((product) => [product.id, product.name]),
    );

    const hasActiveFilters =
        filters.product_id !== null ||
        filters.type !== null ||
        filters.date_from !== null ||
        filters.date_to !== null;

    const exportUrl =
        route('stock-logs.export') +
        buildQuery({
            product_id: filters.product_id,
            type: filters.type,
            date_from: filters.date_from,
            date_to: filters.date_to,
        });

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrors({});

        const nextErrors: Record<string, string> = {};

        if (
            form.date_from !== '' &&
            form.date_to !== '' &&
            form.date_to < form.date_from
        ) {
            nextErrors.date_to = 'The end date must be on or after the start date.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);

            return;
        }

        const query: Record<string, string> = {};

        (['product_id', 'type', 'date_from', 'date_to'] as const).forEach(
            (key) => {
                if (form[key] !== '') {
                    query[key] = form[key];
                }
            },
        );

        router.get(route('stock-logs.index'), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setErrors({});
        setForm({ product_id: '', type: '', date_from: '', date_to: '' });
        router.get(route('stock-logs.index'), {}, {
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Stock History" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-ink">
                        Stock History
                    </h1>
                    <p className="mt-1.5 text-sm text-gray-500">
                        Track every stock-in and stock-out movement across your
                        products.
                    </p>
                </div>
                <a
                    href={exportUrl}
                    className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 sm:self-auto"
                >
                    <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                        <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
                    </svg>
                    Export CSV
                </a>
            </div>

            <form
                onSubmit={applyFilters}
                className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"
            >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
                    <div className="lg:col-span-2">
                        <InputLabel
                            htmlFor="filter-product"
                            value="Product"
                        />
                        <select
                            id="filter-product"
                            value={form.product_id}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    product_id: event.target.value,
                                })
                            }
                            className={selectClass}
                        >
                            <option value="">All products</option>
                            {products.map((product) => (
                                <option
                                    key={product.id}
                                    value={String(product.id)}
                                >
                                    {product.name} ({product.sku})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <InputLabel htmlFor="filter-type" value="Type" />
                        <select
                            id="filter-type"
                            value={form.type}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    type: event.target.value,
                                })
                            }
                            className={selectClass}
                        >
                            <option value="">All types</option>
                            <option value="in">Stock In</option>
                            <option value="out">Stock Out</option>
                        </select>
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="filter-date-from"
                            value="From date"
                        />
                        <TextInput
                            id="filter-date-from"
                            type="date"
                            value={form.date_from}
                            max={form.date_to || undefined}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    date_from: event.target.value,
                                })
                            }
                            className="mt-1 block w-full"
                        />
                        <InputError
                            message={errors.date_from}
                            className="mt-1.5"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="filter-date-to" value="To date" />
                        <TextInput
                            id="filter-date-to"
                            type="date"
                            value={form.date_to}
                            min={form.date_from || undefined}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    date_to: event.target.value,
                                })
                            }
                            className="mt-1 block w-full"
                        />
                        <InputError
                            message={errors.date_to}
                            className="mt-1.5"
                        />
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                    <p className="text-sm text-gray-500">
                        {hasActiveFilters
                            ? 'Showing filtered history. The CSV export uses the same filters.'
                            : 'Showing the complete stock history.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        {hasActiveFilters && (
                            <SecondaryButton onClick={clearFilters}>
                                Clear filters
                            </SecondaryButton>
                        )}
                        <PrimaryButton type="submit">Apply filters</PrimaryButton>
                    </div>
                </div>
            </form>

            <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <div className="flex flex-col gap-1 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
                    <div>
                        <h2 className="text-base font-semibold text-ink">
                            Movement log
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500">
                            {logs.total}{' '}
                            {logs.total === 1 ? 'record' : 'records'}
                            {hasActiveFilters
                                ? ' matching your filters'
                                : ' in total'}
                        </p>
                    </div>
                </div>

                {logs.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                            <svg
                                className="h-7 w-7"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.6}
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </span>
                        <p className="mt-4 text-base font-semibold text-ink">
                            {hasActiveFilters
                                ? 'No stock movements match your filters'
                                : 'No stock movements yet'}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            {hasActiveFilters
                                ? 'Try widening the date range or choosing a different product.'
                                : 'Stock In and Stock Out records will appear here.'}
                        </p>
                        {hasActiveFilters && (
                            <div className="mt-5">
                                <SecondaryButton onClick={clearFilters}>
                                    Clear filters
                                </SecondaryButton>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-line text-sm">
                            <thead>
                                <tr className="bg-canvas/70">
                                    <th
                                        scope="col"
                                        className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 sm:px-6"
                                    >
                                        Date
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                    >
                                        Product
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                    >
                                        Type
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                    >
                                        Quantity
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                    >
                                        Stock after
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                    >
                                        By
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 sm:px-6"
                                    >
                                        Notes
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line/70">
                                {logs.data.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="transition hover:bg-canvas/60"
                                    >
                                        <td className="whitespace-nowrap px-5 py-3.5 text-gray-500 sm:px-6">
                                            {formatDateTime(
                                                log.created_at,
                                                timezone,
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <ProductThumbnail
                                                    name={
                                                        log.product?.name ??
                                                        'Deleted product'
                                                    }
                                                    src={null}
                                                    className="h-9 w-9"
                                                />
                                                <div className="min-w-0">
                                                    <div className="font-semibold text-ink">
                                                        {log.product?.name ??
                                                            productNames.get(
                                                                log.product_id,
                                                            ) ??
                                                            `Product #${log.product_id}`}
                                                    </div>
                                                    <div className="mt-0.5 font-mono text-xs text-gray-500">
                                                        {log.product?.sku}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3.5">
                                            <TypeBadge type={log.type} />
                                        </td>
                                        <td
                                            className={
                                                'whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums ' +
                                                (log.type === 'in'
                                                    ? 'text-emerald-600'
                                                    : 'text-rose-600')
                                            }
                                        >
                                            {formatSignedQuantity(
                                                log.type,
                                                log.quantity,
                                            )}{' '}
                                            <span className="font-normal text-gray-400">
                                                {log.product?.unit}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-gray-700">
                                            {log.stock_after.toLocaleString()}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                                            {log.user?.name}
                                        </td>
                                        <td className="max-w-xs px-5 py-3.5 text-gray-600 sm:px-6">
                                            {log.notes ? (
                                                <span className="line-clamp-2">
                                                    {log.notes}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination paginator={logs} noun="stock movements" />
            </div>
        </AuthenticatedLayout>
    );
}
