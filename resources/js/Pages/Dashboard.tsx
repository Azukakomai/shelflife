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
    categoryCount: number;
    totalStockValue: number;
};

type Health = {
    healthy: number;
    low: number;
    out: number;
};

type CategoryStock = {
    name: string;
    stock: number;
};

type MovementPoint = {
    label: string;
    date: string;
    in: number;
    out: number;
};

const numberFormat = new Intl.NumberFormat('en-US');
const decimalFormat = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

function formatNumber(value: number): string {
    return numberFormat.format(value);
}

const CHART_COLORS = [
    '#6C4CF1',
    '#0EA5E9',
    '#10B981',
    '#F59E0B',
    '#F43F5E',
    '#6366F1',
];

function MovementChart({ points }: { points: MovementPoint[] }) {
    if (points.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                No movement data for this week yet.
            </div>
        );
    }

    const width = 660;
    const height = 250;
    const padding = { top: 16, right: 16, bottom: 34, left: 40 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    const rawMax = Math.max(
        1,
        ...points.map((point) => Math.max(point.in, point.out)),
    );
    const max = Math.ceil(rawMax / 4) * 4;
    const baseline = padding.top + innerHeight;
    const stepX = points.length > 1 ? innerWidth / (points.length - 1) : 0;

    const x = (index: number) =>
        padding.left + (points.length > 1 ? index * stepX : innerWidth / 2);
    const y = (value: number) => baseline - (value / max) * innerHeight;

    const linePath = (key: 'in' | 'out') =>
        points
            .map(
                (point, index) =>
                    `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(
                        point[key],
                    ).toFixed(1)}`,
            )
            .join(' ');

    const areaPath = (key: 'in' | 'out') =>
        `${linePath(key)} L ${x(points.length - 1).toFixed(1)} ${baseline} L ${x(
            0,
        ).toFixed(1)} ${baseline} Z`;

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
        Math.round(max * ratio),
    );

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Stock in and stock out over the last seven days"
        >
            <defs>
                <linearGradient id="stockInFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6C4CF1" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#6C4CF1" stopOpacity="0" />
                </linearGradient>
            </defs>

            {ticks.map((tick) => (
                <g key={tick}>
                    <line
                        x1={padding.left}
                        x2={width - padding.right}
                        y1={y(tick)}
                        y2={y(tick)}
                        stroke="#ECEBF3"
                        strokeDasharray="4 4"
                    />
                    <text
                        x={padding.left - 8}
                        y={y(tick) + 4}
                        textAnchor="end"
                        className="fill-gray-400 text-[10px]"
                    >
                        {formatNumber(tick)}
                    </text>
                </g>
            ))}

            {points.map((point, index) => (
                <text
                    key={point.date}
                    x={x(index)}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-gray-400 text-[11px]"
                >
                    {point.label}
                </text>
            ))}

            <path d={areaPath('in')} fill="url(#stockInFill)" />
            <path
                d={linePath('out')}
                fill="none"
                stroke="#F43F5E"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d={linePath('in')}
                fill="none"
                stroke="#6C4CF1"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {points.map((point, index) => (
                <g key={point.date}>
                    <circle
                        cx={x(index)}
                        cy={y(point.out)}
                        r={3}
                        fill="#fff"
                        stroke="#F43F5E"
                        strokeWidth={2}
                    />
                    <circle
                        cx={x(index)}
                        cy={y(point.in)}
                        r={3.5}
                        fill="#fff"
                        stroke="#6C4CF1"
                        strokeWidth={2}
                    />
                </g>
            ))}
        </svg>
    );
}

function HealthDonut({
    segments,
    total,
}: {
    segments: { value: number; color: string }[];
    total: number;
}) {
    let cumulative = 0;

    return (
        <div className="relative mx-auto h-40 w-40">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#F1F0F6"
                    strokeWidth="14"
                />
                {total > 0 &&
                    segments
                        .filter((segment) => segment.value > 0)
                        .map((segment, index) => {
                            const percent = (segment.value / total) * 100;
                            const offset = cumulative;
                            cumulative += percent;

                            return (
                                <circle
                                    key={index}
                                    cx="50"
                                    cy="50"
                                    r="38"
                                    fill="none"
                                    stroke={segment.color}
                                    strokeWidth="14"
                                    pathLength={100}
                                    strokeDasharray={`${percent} ${
                                        100 - percent
                                    }`}
                                    strokeDashoffset={-offset}
                                />
                            );
                        })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold tabular-nums tracking-tight text-ink">
                    {formatNumber(total)}
                </span>
                <span className="text-xs font-medium text-gray-500">
                    Products
                </span>
            </div>
        </div>
    );
}

export default function Dashboard({
    summary,
    health,
    categoryStock,
    movementTrend,
    lowStockProducts,
    recentLogs,
}: PageProps<{
    summary: Summary;
    health: Health;
    categoryStock: CategoryStock[];
    movementTrend: MovementPoint[];
    lowStockProducts: Product[];
    recentLogs: StockLog[];
}>) {
    const { timezone } = usePage().props;

    const now = new Date();
    const hour = Number(
        new Intl.DateTimeFormat('en-GB', {
            timeZone: timezone,
            hour: '2-digit',
            hour12: false,
        }).format(now),
    );
    const greeting =
        hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const formattedDate = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    }).format(now);
    const firstName = (
        usePage().props.auth.user.name.split(' ')[0] ?? 'there'
    ).trim();

    const weekIn = movementTrend.reduce((total, point) => total + point.in, 0);
    const weekOut = movementTrend.reduce((total, point) => total + point.out, 0);

    const healthSegments = [
        {
            label: 'Healthy',
            value: health.healthy,
            color: '#10B981',
            dotClass: 'bg-emerald-500',
        },
        {
            label: 'Low stock',
            value: health.low,
            color: '#F59E0B',
            dotClass: 'bg-amber-500',
        },
        {
            label: 'Out of stock',
            value: health.out,
            color: '#F43F5E',
            dotClass: 'bg-rose-500',
        },
    ];

    const cards = [
        {
            name: 'Total Products',
            value: formatNumber(summary.totalProducts),
            pill: `${formatNumber(summary.categoryCount)} ${
                summary.categoryCount === 1 ? 'category' : 'categories'
            }`,
            pillClass: 'bg-brand-50 text-brand-700',
            helper: 'Active items in the catalog',
            iconClass: 'bg-brand-50 text-brand-600',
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
            value: formatNumber(summary.totalStockUnits),
            pill: `${formatNumber(health.healthy)} healthy`,
            pillClass: 'bg-emerald-50 text-emerald-700',
            helper: 'Units on hand across products',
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
                        d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3"
                    />
                </svg>
            ),
        },
        {
            name: 'Low-Stock Alerts',
            value: formatNumber(summary.lowStockCount),
            pill: summary.lowStockCount > 0 ? 'Needs attention' : 'All clear',
            pillClass:
                summary.lowStockCount > 0
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-emerald-50 text-emerald-700',
            helper: `${formatNumber(health.low)} low Â· ${formatNumber(
                health.out,
            )} out of stock`,
            iconClass:
                summary.lowStockCount > 0
                    ? 'bg-rose-50 text-rose-600'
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
        {
            name: 'Stock Value',
            value: decimalFormat.format(summary.totalStockValue),
            pill: 'Catalog value',
            pillClass: 'bg-amber-50 text-amber-700',
            helper: 'Units on hand Ã— unit price',
            iconClass: 'bg-amber-50 text-amber-600',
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
                        d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
            ),
        },
    ];

    const healthTotal = health.healthy + health.low + health.out;
    const maxCategoryStock = Math.max(
        1,
        ...categoryStock.map((category) => category.stock),
    );

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
                        {formattedDate}
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
                        Dashboard
                    </h1>
                    <p className="mt-1.5 text-sm text-gray-500">
                        {greeting}, {firstName}. Here&apos;s what&apos;s
                        happening with your inventory today.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href={route('stock-logs.index')}
                        className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                    >
                        Stock history
                    </Link>
                    <Link
                        href={route('products.index')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                    >
                        Manage products
                        <span aria-hidden="true">â†’</span>
                    </Link>
                </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <div
                        key={card.name}
                        className="rounded-2xl border border-line bg-white p-5 shadow-card"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-500">
                                    {card.name}
                                </p>
                                <p className="mt-2 truncate text-[1.7rem] font-bold leading-none tracking-tight tabular-nums text-ink">
                                    {card.value}
                                </p>
                            </div>
                            <span
                                className={
                                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ' +
                                    card.iconClass
                                }
                            >
                                {card.icon}
                            </span>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span
                                className={
                                    'inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold leading-none ' +
                                    card.pillClass
                                }
                            >
                                {card.pill}
                            </span>
                            <p className="truncate text-xs text-gray-500">
                                {card.helper}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-3">
                <section className="rounded-2xl border border-line bg-white shadow-card xl:col-span-2">
                    <div className="flex flex-col gap-3 p-5 pb-2 sm:flex-row sm:items-center sm:justify-between sm:p-6 sm:pb-2">
                        <div>
                            <h2 className="text-base font-semibold text-ink">
                                Stock Movement
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Units moved in and out over the last 7 days.
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-semibold text-gray-500">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2.5 w-2.5 rounded-full bg-brand-500"
                                    aria-hidden="true"
                                />
                                In {formatNumber(weekIn)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2.5 w-2.5 rounded-full bg-rose-500"
                                    aria-hidden="true"
                                />
                                Out {formatNumber(weekOut)}
                            </span>
                        </div>
                    </div>
                    <div className="px-2 pb-4 sm:px-4 sm:pb-5">
                        <MovementChart points={movementTrend} />
                    </div>
                </section>

                <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
                    <div>
                        <h2 className="text-base font-semibold text-ink">
                            Inventory Health
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500">
                            Stock status by product
                        </p>
                    </div>
                    <div className="mt-5">
                        <HealthDonut
                            segments={healthSegments}
                            total={healthTotal}
                        />
                    </div>
                    <ul className="mt-6 space-y-3">
                        {healthSegments.map((segment) => (
                            <li
                                key={segment.label}
                                className="flex items-center justify-between gap-3 text-sm"
                            >
                                <span className="flex items-center gap-2.5 text-gray-600">
                                    <span
                                        className={
                                            'h-2.5 w-2.5 rounded-full ' +
                                            segment.dotClass
                                        }
                                        aria-hidden="true"
                                    />
                                    {segment.label}
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="font-semibold tabular-nums text-ink">
                                        {formatNumber(segment.value)}
                                    </span>
                                    <span className="w-10 text-right text-xs tabular-nums text-gray-400">
                                        {healthTotal > 0
                                            ? `${Math.round(
                                                  (segment.value / healthTotal) *
                                                      100,
                                              )}%`
                                            : '0%'}
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-3">
                <section
                    id="low-stock"
                    className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white shadow-card xl:col-span-2"
                >
                    <div className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div>
                            <h2 className="text-base font-semibold text-ink">
                                Low-Stock Items
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Products at or below their minimum stock
                                level.
                            </p>
                        </div>
                        <Link
                            href={route('products.index')}
                            className="shrink-0 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
                        >
                            Manage products â†’
                        </Link>
                    </div>

                    {lowStockProducts.length === 0 ? (
                        <div className="flex flex-col items-center px-6 pb-10 pt-2 text-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                <svg
                                    className="h-6 w-6"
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
                            <p className="mt-3 text-sm font-medium text-ink">
                                All products are above their minimum stock
                                level.
                            </p>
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
                                            Product
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                        >
                                            Stock
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                                        >
                                            Minimum
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400 sm:px-6"
                                        >
                                            <span className="sr-only">
                                                Action
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/70">
                                    {lowStockProducts.map((product) => (
                                        <tr
                                            key={product.id}
                                            className="transition hover:bg-canvas/60"
                                        >
                                            <td className="px-5 py-3.5 sm:px-6">
                                                <div className="flex items-center gap-3">
                                                    <ProductThumbnail
                                                        name={product.name}
                                                        src={product.image_url}
                                                        className="h-10 w-10"
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="font-semibold text-ink">
                                                            {product.name}
                                                        </div>
                                                        <div className="mt-0.5 text-xs text-gray-500">
                                                            {product.sku}
                                                            {product.category
                                                                ? ` Â· ${product.category.name}`
                                                                : ''}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5">
                                                <StockBadge product={product} />
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-gray-600">
                                                {formatNumber(
                                                    product.min_stock,
                                                )}{' '}
                                                {product.unit}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3.5 text-right sm:px-6">
                                                <Link
                                                    href={route(
                                                        'products.index',
                                                        {
                                                            search: product.sku,
                                                        },
                                                    )}
                                                    className="inline-flex items-center rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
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

                <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold text-ink">
                                Stock by Category
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Top categories by units on hand
                            </p>
                        </div>
                    </div>

                    {categoryStock.length === 0 ? (
                        <p className="mt-6 text-sm text-gray-500">
                            Add products with stock to see a category
                            breakdown.
                        </p>
                    ) : (
                        <ul className="mt-5 space-y-4">
                            {categoryStock.map((category, index) => (
                                <li key={category.name}>
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="flex min-w-0 items-center gap-2.5">
                                            <span
                                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        CHART_COLORS[
                                                            index %
                                                                CHART_COLORS.length
                                                        ],
                                                }}
                                                aria-hidden="true"
                                            />
                                            <span className="truncate font-medium text-gray-700">
                                                {category.name}
                                            </span>
                                        </span>
                                        <span className="shrink-0 tabular-nums text-gray-500">
                                            <span className="font-semibold text-ink">
                                                {formatNumber(category.stock)}
                                            </span>{' '}
                                            units
                                        </span>
                                    </div>
                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${Math.max(
                                                    4,
                                                    Math.round(
                                                        (category.stock /
                                                            maxCategoryStock) *
                                                            100,
                                                    ),
                                                )}%`,
                                                backgroundColor:
                                                    CHART_COLORS[
                                                        index %
                                                            CHART_COLORS.length
                                                    ],
                                            }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <div className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                        <h2 className="text-base font-semibold text-ink">
                            Recent Stock Movements
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500">
                            The 10 latest stock in and stock out records.
                        </p>
                    </div>
                    <Link
                        href={route('stock-logs.index')}
                        className="shrink-0 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
                    >
                        View full history â†’
                    </Link>
                </div>

                {recentLogs.length === 0 ? (
                    <p className="px-6 pb-10 pt-2 text-center text-sm text-gray-500">
                        No stock movements have been recorded yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-line text-sm">
                            <thead>
                                <tr className="bg-canvas/70">
                                    <th
                                        scope="col"
                                        className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 sm:px-6"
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
                                        className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400 sm:px-6"
                                    >
                                        Date
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line/70">
                                {recentLogs.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="transition hover:bg-canvas/60"
                                    >
                                        <td className="px-5 py-3.5 sm:px-6">
                                            <div className="font-semibold text-ink">
                                                {log.product?.name}
                                            </div>
                                            <div className="mt-0.5 font-mono text-xs text-gray-500">
                                                {log.product?.sku}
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
                                            {formatNumber(log.stock_after)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                                            {log.user?.name}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-3.5 text-right text-gray-500 sm:px-6">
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
        </AuthenticatedLayout>
    );
}
