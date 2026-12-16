import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Pagination from '@/Components/Pagination';
import ProductThumbnail from '@/Components/ProductThumbnail';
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
    'mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-8 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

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
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Stock History
                </h2>
            }
        >
            <Head title="Stock History" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={applyFilters}
                        className="rounded-lg bg-white p-4 shadow-sm sm:p-5"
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
                                <InputLabel
                                    htmlFor="filter-date-to"
                                    value="To date"
                                />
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

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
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
                                <SecondaryButton type="submit">
                                    Apply filters
                                </SecondaryButton>
                                <a
                                    href={exportUrl}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-gray-700 focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-gray-900"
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
                        </div>
                    </form>

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        {logs.data.length === 0 ? (
                            <div className="flex flex-col items-center px-6 py-14 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                    <svg
                                        className="h-6 w-6"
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
                                <p className="mt-4 text-sm font-medium text-gray-900">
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
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
                                            >
                                                Date
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Product
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Type
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Quantity
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Stock after
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                By
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
                                            >
                                                Notes
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {logs.data.map((log) => (
                                            <tr
                                                key={log.id}
                                                className="hover:bg-gray-50/70"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-500 sm:px-6">
                                                    {formatDateTime(
                                                        log.created_at,
                                                        timezone,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <ProductThumbnail
                                                            name={
                                                                log.product
                                                                    ?.name ??
                                                                'Deleted product'
                                                            }
                                                            src={null}
                                                            className="h-8 w-8"
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="font-medium text-gray-900">
                                                                {log.product
                                                                    ?.name ??
                                                                    productNames.get(
                                                                        log.product_id,
                                                                    ) ??
                                                                    `Product #${log.product_id}`}
                                                            </div>
                                                            <div className="font-mono text-xs text-gray-500">
                                                                {
                                                                    log.product
                                                                        ?.sku
                                                                }
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <TypeBadge type={log.type} />
                                                </td>
                                                <td
                                                    className={
                                                        'whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums ' +
                                                        (log.type === 'in'
                                                            ? 'text-emerald-700'
                                                            : 'text-rose-700')
                                                    }
                                                >
                                                    {formatSignedQuantity(
                                                        log.type,
                                                        log.quantity,
                                                    )}{' '}
                                                    <span className="font-normal text-gray-500">
                                                        {log.product?.unit}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-gray-700">
                                                    {log.stock_after.toLocaleString()}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                                                    {log.user?.name}
                                                </td>
                                                <td className="max-w-xs px-4 py-3 text-gray-600 sm:px-6">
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
