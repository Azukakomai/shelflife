import ProductThumbnail from '@/Components/ProductThumbnail';
import StockBadge from '@/Components/StockBadge';
import TypeBadge from '@/Components/TypeBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateTime, formatSignedQuantity } from '@/lib/format';
import { PageProps, Product, StockLog } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

type Summary = {
    totalProducts: number;
    totalStockUnits: number;
    lowStockCount: number;
};

export default function Dashboard({
    summary,
    lowStockProducts,
    recentLogs,
}: PageProps<{
    summary: Summary;
    lowStockProducts: Product[];
    recentLogs: StockLog[];
}>) {
    const { timezone } = usePage().props;

    const cards = [
        {
            name: 'Total Products',
            value: summary.totalProducts,
            description: 'Products in the catalog',
            iconClass: 'bg-indigo-50 text-indigo-600',
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                    />
                </svg>
            ),
        },
        {
            name: 'Total Stock Units',
            value: summary.totalStockUnits,
            description: 'Units on hand across all products',
            iconClass: 'bg-sky-50 text-sky-600',
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"
                    />
                </svg>
            ),
        },
        {
            name: 'Low-Stock Alerts',
            value: summary.lowStockCount,
            description:
                summary.lowStockCount > 0
                    ? 'At or below minimum stock'
                    : 'Everything is above minimum stock',
            iconClass:
                summary.lowStockCount > 0
                    ? 'bg-red-50 text-red-600'
                    : 'bg-emerald-50 text-emerald-600',
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                    />
                </svg>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {cards.map((card) => (
                            <div
                                key={card.name}
                                className="flex items-start justify-between gap-4 rounded-lg bg-white p-5 shadow-sm"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-500">
                                        {card.name}
                                    </p>
                                    <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-gray-900">
                                        {card.value.toLocaleString()}
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        {card.description}
                                    </p>
                                </div>
                                <span
                                    className={
                                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ' +
                                        card.iconClass
                                    }
                                >
                                    {card.icon}
                                </span>
                            </div>
                        ))}
                    </div>

                    <section className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <div className="flex flex-col gap-1 border-b border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div>
                                <h3 className="text-base font-semibold text-gray-900">
                                    Low-stock items
                                </h3>
                                <p className="mt-0.5 text-sm text-gray-500">
                                    Products at or below their minimum stock
                                    level.
                                </p>
                            </div>
                            {lowStockProducts.length > 0 && (
                                <Link
                                    href={route('products.index')}
                                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                                >
                                    Manage products →
                                </Link>
                            )}
                        </div>

                        {lowStockProducts.length === 0 ? (
                            <div className="flex flex-col items-center px-6 py-10 text-center">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                    <svg
                                        className="h-5 w-5"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.42l2.793 2.794 6.793-6.794a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </span>
                                <p className="mt-3 text-sm font-medium text-gray-900">
                                    All products are above their minimum stock
                                    level.
                                </p>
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
                                                Product
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Stock
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Minimum
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
                                            >
                                                <span className="sr-only">
                                                    Action
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {lowStockProducts.map((product) => (
                                            <tr key={product.id}>
                                                <td className="px-4 py-3 sm:px-6">
                                                    <div className="flex items-center gap-3">
                                                        <ProductThumbnail
                                                            name={product.name}
                                                            src={
                                                                product.image_url
                                                            }
                                                            className="h-9 w-9"
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="font-medium text-gray-900">
                                                                {product.name}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                {product.sku}
                                                                {product.category
                                                                    ? ` · ${product.category.name}`
                                                                    : ''}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <StockBadge
                                                        product={product}
                                                    />
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-gray-600">
                                                    {product.min_stock.toLocaleString()}{' '}
                                                    {product.unit}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right sm:px-6">
                                                    <Link
                                                        href={route(
                                                            'products.index',
                                                            {
                                                                search: product.sku,
                                                            },
                                                        )}
                                                        className="inline-flex items-center rounded-md bg-gray-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
                                                        aria-label={`Restock ${product.name}`}
                                                    >
                                                        Restock
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <div className="flex flex-col gap-1 border-b border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div>
                                <h3 className="text-base font-semibold text-gray-900">
                                    Recent stock movements
                                </h3>
                                <p className="mt-0.5 text-sm text-gray-500">
                                    The 10 latest stock in and stock out
                                    records.
                                </p>
                            </div>
                            <Link
                                href={route('stock-logs.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                            >
                                View full history →
                            </Link>
                        </div>

                        {recentLogs.length === 0 ? (
                            <p className="px-6 py-10 text-center text-sm text-gray-500">
                                No stock movements have been recorded yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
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
                                                className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
                                            >
                                                Date
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {recentLogs.map((log) => (
                                            <tr key={log.id}>
                                                <td className="px-4 py-3 sm:px-6">
                                                    <div className="font-medium text-gray-900">
                                                        {log.product?.name}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {log.product?.sku}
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
                                                    {
                                                        formatSignedQuantity(
                                                            log.type,
                                                            log.quantity,
                                                        )
                                                    }{' '}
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
                                                <td className="whitespace-nowrap px-4 py-3 text-right text-gray-500 sm:px-6">
                                                    {formatDateTime(
                                                        log.created_at,
                                                        timezone,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
