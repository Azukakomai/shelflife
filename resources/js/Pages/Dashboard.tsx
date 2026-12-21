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

function ArrowUpRight({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
        >
            <path
                fillRule="evenodd"
                d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
                clipRule="evenodd"
            />
        </svg>
    );
}

function MovementChart({ points }: { points: MovementPoint[] }) {
    if (points.length === 0) {
        return (
            <div className="flex h-40 items-center justify-center text-xs text-gray-400">
                No movement data for this week yet.
            </div>
        );
    }

    const width = 320;
    const height = 170;
    const padding = { top: 8, right: 16, bottom: 22, left: 32 };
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

    const areaPath = `${linePath('in')} L ${x(points.length - 1).toFixed(
        1,
    )} ${baseline} L ${x(0).toFixed(1)} ${baseline} Z`;

    const ticks = [0, 0.5, 1].map((ratio) => Math.round(max * ratio));

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Stock in and stock out over the last seven days"
        >
            <defs>
                <linearGradient id="stockInFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6C4CF1" stopOpacity="0.18" />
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
                        stroke="#EFEEF6"
                        strokeDasharray={tick === 0 ? undefined : '3 4'}
                    />
                    <text
                        x={padding.left - 8}
                        y={y(tick) + 3}
                        textAnchor="end"
                        className="fill-gray-400 text-[9px]"
                    >
                        {formatNumber(tick)}
                    </text>
                </g>
            ))}

            {points.map((point, index) => (
                <text
                    key={point.date}
                    x={x(index)}
                    y={height - 6}
                    textAnchor="middle"
                    className={
                        'text-[9px] ' +
                        (index === points.length - 1
                            ? 'fill-ink font-semibold'
                            : 'fill-gray-400')
                    }
                >
                    {point.label}
                </text>
            ))}

            <path d={areaPath} fill="url(#stockInFill)" />
            <path
                d={linePath('out')}
                fill="none"
                stroke="#F43F5E"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d={linePath('in')}
                fill="none"
                stroke="#6C4CF1"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {points.map((point, index) => (
                <g key={point.date}>
                    <circle
                        cx={x(index)}
                        cy={y(point.out)}
                        r={2.5}
                        fill="#fff"
                        stroke="#F43F5E"
                        strokeWidth={1.8}
                    />
                    <circle
                        cx={x(index)}
                        cy={y(point.in)}
                        r={3}
                        fill="#fff"
                        stroke="#6C4CF1"
                        strokeWidth={1.8}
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
        <div className="relative h-36 w-36">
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
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                <span className="text-xl font-semibold tabular-nums text-ink">
                    {formatNumber(total)}
                </span>
                <span className="text-[11px] text-gray-400">Products</span>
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
            helper: 'Active items',
            iconClass: 'bg-brand-50 text-brand-600',
            icon: (
                <svg
                    className="h-[18px] w-[18px]"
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
            pillClass: 'bg-sky-50 text-sky-700',
            helper: 'Across products',
            iconClass: 'bg-sky-50 text-sky-600',
            icon: (
                <svg
                    className="h-[18px] w-[18px]"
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
            helper: `${formatNumber(health.low)} low · ${formatNumber(
                health.out,
            )} out`,
            iconClass:
                summary.lowStockCount > 0
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-emerald-50 text-emerald-600',
            icon: (
                <svg
                    className="h-[18px] w-[18px]"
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
            pillClass: 'bg-emerald-50 text-emerald-700',
            helper: 'Units × unit price',
            iconClass: 'bg-emerald-50 text-emerald-600',
            icon: (
                <svg
                    className="h-[18px] w-[18px]"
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
    const topCategories = categoryStock.slice(0, 5);

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="page-title">Dashboard</h1>
                        <p className="page-subtitle">
                            {greeting}, {firstName}. Here&apos;s your inventory
                            on {formattedDate}.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('stock-logs.index')}
                            className="ghost-pill"
                        >
                            Stock history
                        </Link>
                        <Link
                            href={route('products.index')}
                            className="action-pill"
                        >
                            Manage products
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card) => (
                        <div key={card.name} className="panel p-5">
                            <div className="flex items-center gap-2.5">
                                <span
                                    className={
                                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ' +
                                        card.iconClass
                                    }
                                >
                                    {card.icon}
                                </span>
                                <p className="text-[13px] font-medium text-gray-500">
                                    {card.name}
                                </p>
                                <ArrowUpRight className="ms-auto h-4 w-4 text-gray-300" />
                            </div>
                            <p className="mt-4 truncate text-2xl font-semibold leading-none tracking-tight tabular-nums text-ink">
                                {card.value}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span
                                    className={
                                        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ' +
                                        card.pillClass
                                    }
                                >
                                    {card.pill}
                                </span>
                                <p className="text-[11px] text-gray-400">
                                    {card.helper}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <section className="panel flex flex-col p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 className="card-title">Stock Movement</h2>
                                <p className="card-subtitle">
                                    In {formatNumber(weekIn)} · Out{' '}
                                    {formatNumber(weekOut)} units
                                </p>
                            </div>
                            <Link
                                href={route('stock-logs.index')}
                                className="icon-button"
                                aria-label="View stock history"
                            >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        <div className="mt-3 flex items-center gap-4 text-[11px] font-medium text-gray-500">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2 w-2 rounded-full bg-brand-500"
                                    aria-hidden="true"
                                />
                                Stock in
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2 w-2 rounded-full bg-rose-500"
                                    aria-hidden="true"
                                />
                                Stock out
                            </span>
                        </div>
                        <div className="mt-3 flex-1">
                            <MovementChart points={movementTrend} />
                        </div>
                    </section>

                    <section className="panel flex flex-col p-5">
                        <div>
                            <h2 className="card-title">Inventory Health</h2>
                            <p className="card-subtitle">
                                Stock status by product
                            </p>
                        </div>
                        <div className="mt-4 flex flex-1 items-center justify-center">
                            <HealthDonut
                                segments={healthSegments}
                                total={healthTotal}
                            />
                        </div>
                        <ul className="mt-4 space-y-2.5">
                            {healthSegments.map((segment) => (
                                <li
                                    key={segment.label}
                                    className="flex items-center justify-between gap-3 text-[13px]"
                                >
                                    <span className="flex items-center gap-2 text-gray-600">
                                        <span
                                            className={
                                                'h-2 w-2 rounded-full ' +
                                                segment.dotClass
                                            }
                                            aria-hidden="true"
                                        />
                                        {segment.label}
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <span className="font-medium tabular-nums text-ink">
                                            {formatNumber(segment.value)}
                                        </span>
                                        <span className="w-8 text-right text-[11px] tabular-nums text-gray-400">
                                            {healthTotal > 0
                                                ? `${Math.round(
                                                      (segment.value /
                                                          healthTotal) *
                                                          100,
                                                  )}%`
                                                : '0%'}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="panel flex flex-col p-5">
                        <div>
                            <h2 className="card-title">Stock by Category</h2>
                            <p className="card-subtitle">
                                Units on hand by category
                            </p>
                        </div>

                        {topCategories.length === 0 ? (
                            <p className="mt-4 text-xs text-gray-400">
                                Add products with stock to see a category
                                breakdown.
                            </p>
                        ) : (
                            <ul className="mt-4 space-y-3">
                                {topCategories.map((category) => (
                                    <li key={category.name}>
                                        <div className="flex items-center justify-between gap-3 text-[13px]">
                                            <span className="truncate font-medium text-gray-600">
                                                {category.name}
                                            </span>
                                            <span className="shrink-0 tabular-nums text-gray-500">
                                                {formatNumber(category.stock)}{' '}
                                                <span className="text-[11px] text-gray-400">
                                                    units
                                                </span>
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                                            <div
                                                className="h-full rounded-full bg-brand-500"
                                                style={{
                                                    width: `${Math.max(
                                                        4,
                                                        Math.round(
                                                            (category.stock /
                                                                maxCategoryStock) *
                                                                100,
                                                        ),
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <div className="grid items-stretch gap-4 xl:grid-cols-3">
                    <section
                        id="low-stock"
                        className="panel scroll-mt-24 overflow-hidden xl:col-span-2"
                    >
                        <div className="flex items-start justify-between gap-3 p-5">
                            <div>
                                <h2 className="card-title">Low-Stock Items</h2>
                                <p className="card-subtitle">
                                    Products at or below their minimum stock
                                </p>
                            </div>
                            <Link
                                href={route('products.index')}
                                className="ghost-pill !px-3 !py-1.5"
                            >
                                Manage products
                            </Link>
                        </div>

                        {lowStockProducts.length === 0 ? (
                            <div className="flex flex-col items-center px-5 pb-8 text-center">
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
                                <p className="mt-3 text-[13px] text-gray-500">
                                    All products are above their minimum stock
                                    level.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead>
                                        <tr className="border-y border-line bg-canvas/60">
                                            <th scope="col" className="th">
                                                Product
                                            </th>
                                            <th scope="col" className="th">
                                                Stock
                                            </th>
                                            <th scope="col" className="th">
                                                Min. stock
                                            </th>
                                            <th
                                                scope="col"
                                                className="th text-right"
                                            >
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line/70">
                                        {lowStockProducts.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="transition hover:bg-canvas/50"
                                            >
                                                <td className="td">
                                                    <div className="flex items-center gap-3">
                                                        <ProductThumbnail
                                                            name={product.name}
                                                            src={
                                                                product.image_url
                                                            }
                                                            className="h-9 w-9"
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="text-[13px] font-medium text-ink">
                                                                {product.name}
                                                            </div>
                                                            <div className="mt-0.5 text-[11px] text-gray-400">
                                                                {product.sku}
                                                                {product.category
                                                                    ? ` · ${product.category.name}`
                                                                    : ''}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="td whitespace-nowrap">
                                                    <StockBadge
                                                        product={product}
                                                    />
                                                </td>
                                                <td className="td whitespace-nowrap tabular-nums">
                                                    {formatNumber(
                                                        product.min_stock,
                                                    )}{' '}
                                                    {product.unit}
                                                </td>
                                                <td className="td whitespace-nowrap text-right">
                                                    <Link
                                                        href={route(
                                                            'products.index',
                                                            {
                                                                search: product.sku,
                                                            },
                                                        )}
                                                        className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-[11px] font-medium text-brand-700 transition hover:bg-brand-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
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

                    <section className="panel flex flex-col p-5">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="card-title">Inventory Insight</h2>
                            <span
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-brand-600"
                                aria-hidden="true"
                            >
                                <svg
                                    className="h-3.5 w-3.5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path d="M10 1.5l1.9 5.1a2 2 0 001.2 1.2l5.1 1.9-5.1 1.9a2 2 0 00-1.2 1.2L10 18.5l-1.9-5.7a2 2 0 00-1.2-1.2L1.8 9.7l5.1-1.9a2 2 0 001.2-1.2L10 1.5z" />
                                </svg>
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
                            <span
                                className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-300 via-brand-500 to-brand-800 text-white shadow-soft"
                                aria-hidden="true"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path d="M10 1.5l1.9 5.1a2 2 0 001.2 1.2l5.1 1.9-5.1 1.9a2 2 0 00-1.2 1.2L10 18.5l-1.9-5.7a2 2 0 00-1.2-1.2L1.8 9.7l5.1-1.9a2 2 0 001.2-1.2L10 1.5z" />
                                </svg>
                            </span>
                            <p className="mt-3 text-sm font-medium text-ink">
                                {greeting}, {firstName}
                            </p>
                            <p className="mt-1 max-w-[16rem] text-xs leading-5 text-gray-500">
                                {summary.lowStockCount > 0
                                    ? `${formatNumber(summary.lowStockCount)} ${
                                          summary.lowStockCount === 1
                                              ? 'product needs'
                                              : 'products need'
                                      } restocking. Review low-stock items before they run out.`
                                    : `All ${formatNumber(
                                          summary.totalProducts,
                                      )} products are above minimum stock. ${
                                          formatNumber(summary.totalStockUnits)
                                      } units are on hand.`}
                            </p>
                            <div className="mt-3 flex flex-wrap justify-center gap-2">
                                <a
                                    href="#low-stock"
                                    className="rounded-full border border-line px-2.5 py-1 text-[11px] text-gray-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                                >
                                    Low-stock items
                                </a>
                                <Link
                                    href={route('stock-logs.index')}
                                    className="rounded-full border border-line px-2.5 py-1 text-[11px] text-gray-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                                >
                                    Stock history
                                </Link>
                            </div>
                        </div>

                        {summary.lowStockCount > 0 ? (
                            <a href="#low-stock" className="action-pill w-full">
                                Review low stock
                            </a>
                        ) : (
                            <Link
                                href={route('products.index')}
                                className="action-pill w-full"
                            >
                                Manage products
                            </Link>
                        )}
                    </section>
                </div>

                <section className="panel overflow-hidden">
                    <div className="flex items-start justify-between gap-3 p-5">
                        <div>
                            <h2 className="card-title">
                                Recent Stock Movements
                            </h2>
                            <p className="card-subtitle">
                                The 10 latest stock in and stock out records
                            </p>
                        </div>
                        <Link
                            href={route('stock-logs.index')}
                            className="ghost-pill !px-3 !py-1.5"
                        >
                            View history
                        </Link>
                    </div>

                    {recentLogs.length === 0 ? (
                        <p className="px-5 pb-8 text-center text-xs text-gray-400">
                            No stock movements have been recorded yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="border-y border-line bg-canvas/60">
                                        <th scope="col" className="th">
                                            Product
                                        </th>
                                        <th scope="col" className="th">
                                            Type
                                        </th>
                                        <th
                                            scope="col"
                                            className="th text-right"
                                        >
                                            Quantity
                                        </th>
                                        <th
                                            scope="col"
                                            className="th text-right"
                                        >
                                            Stock after
                                        </th>
                                        <th scope="col" className="th">
                                            By
                                        </th>
                                        <th
                                            scope="col"
                                            className="th text-right"
                                        >
                                            Date
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/70">
                                    {recentLogs.map((log) => (
                                        <tr
                                            key={log.id}
                                            className="transition hover:bg-canvas/50"
                                        >
                                            <td className="td">
                                                <div className="text-[13px] font-medium text-ink">
                                                    {log.product?.name}
                                                </div>
                                                <div className="mt-0.5 font-mono text-[11px] text-gray-400">
                                                    {log.product?.sku}
                                                </div>
                                            </td>
                                            <td className="td whitespace-nowrap">
                                                <TypeBadge type={log.type} />
                                            </td>
                                            <td
                                                className={
                                                    'td whitespace-nowrap text-right font-medium tabular-nums ' +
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
                                            <td className="td whitespace-nowrap text-right tabular-nums">
                                                {formatNumber(log.stock_after)}
                                            </td>
                                            <td className="td whitespace-nowrap">
                                                {log.user?.name}
                                            </td>
                                            <td className="td whitespace-nowrap text-right text-xs text-gray-400">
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
        </AuthenticatedLayout>
    );
}
