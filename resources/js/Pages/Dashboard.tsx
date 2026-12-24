import ProductThumbnail from '@/Components/ProductThumbnail';
import StockBadge from '@/Components/StockBadge';
import TypeBadge from '@/Components/TypeBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateTime, formatSignedQuantity } from '@/lib/format';
import { PageProps, Product, StockLog } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    FocusEvent,
    FormEvent,
    MouseEvent,
    useRef,
    useState,
} from 'react';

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

type HealthSegment = {
    label: string;
    value: number;
    color: string;
    dotClass: string;
};

type SpeechResultEvent = {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionLike = {
    lang: string;
    interimResults: boolean;
    onresult: (event: SpeechResultEvent) => void;
    onend: () => void;
    onerror: () => void;
    start: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const CHART_IN = '#6338F6';
const CHART_OUT = '#F43F5E';
const HEALTHY_COLOR = '#22C55E';
const LOW_COLOR = '#F59E0B';
const OUT_COLOR = '#F43F5E';
const CATEGORY_SEGMENTS = 18;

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

function SparkleIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M10 1.5l1.9 5.1a2 2 0 001.2 1.2l5.1 1.9-5.1 1.9a2 2 0 00-1.2 1.2L10 18.5l-1.9-5.7a2 2 0 00-1.2-1.2L1.8 9.7l5.1-1.9a2 2 0 001.2-1.2L10 1.5z" />
        </svg>
    );
}

function MovementChart({ points }: { points: MovementPoint[] }) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    if (points.length === 0) {
        return (
            <div className="flex h-48 items-center justify-center text-xs text-gray-500">
                No movement data for this week yet.
            </div>
        );
    }

    const width = 340;
    const height = 238;
    const padding = { top: 40, right: 10, bottom: 30, left: 10 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    const baseline = padding.top + innerHeight;
    const maxValue = Math.max(
        0,
        ...points.map((point) => Math.max(point.in, point.out)),
    );
    const niceMax = Math.max(4, Math.ceil(maxValue / 4) * 4);
    const slot = innerWidth / points.length;
    const centerX = (index: number) =>
        padding.left + slot * index + slot / 2;
    const valueY = (value: number) =>
        baseline - (value / niceMax) * innerHeight;

    let peakIndex = points.length - 1;
    let peakTotal = -1;

    points.forEach((point, index) => {
        const total = point.in + point.out;

        if (total >= peakTotal) {
            peakTotal = total;
            peakIndex = index;
        }
    });

    const activeIndex = hoveredIndex ?? peakIndex;
    const activePoint = points[activeIndex];

    const calloutLabel = (() => {
        if (activePoint.in === 0 && activePoint.out === 0) {
            return 'No movement';
        }

        if (activePoint.in > 0 && activePoint.out > 0) {
            return `${formatNumber(activePoint.in)} in · ${formatNumber(
                activePoint.out,
            )} out`;
        }

        if (activePoint.in > 0) {
            return `${formatNumber(activePoint.in)} in`;
        }

        return `${formatNumber(activePoint.out)} out`;
    })();

    const calloutWidth = Math.min(
        130,
        Math.max(54, calloutLabel.length * 5.1 + 22),
    );
    const activeCenter = centerX(activeIndex);
    const calloutX = Math.max(
        padding.left,
        Math.min(
            width - padding.right - calloutWidth,
            activeCenter - calloutWidth / 2,
        ),
    );

    const bindDay = (index: number) => ({
        onMouseEnter: (_event: MouseEvent<SVGGElement>) =>
            setHoveredIndex(index),
        onMouseLeave: (_event: MouseEvent<SVGGElement>) =>
            setHoveredIndex(null),
        onFocus: (_event: FocusEvent<SVGGElement>) =>
            setHoveredIndex(index),
        onBlur: (_event: FocusEvent<SVGGElement>) => setHoveredIndex(null),
    });

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="mx-auto h-auto w-full max-w-[400px] overflow-visible"
            role="group"
            aria-label="Stock in and stock out over the last seven days"
        >
            <rect
                x={activeCenter - 15}
                y={padding.top - 10}
                width={30}
                height={innerHeight + 20}
                rx={15}
                fill="#F4F1FF"
            />

            {points.map((point, index) => {
                const cx = centerX(index);

                return (
                    <g key={`track-${point.date}`} aria-hidden="true">
                        <line
                            x1={cx}
                            x2={cx}
                            y1={baseline}
                            y2={padding.top}
                            stroke="#EFEDF7"
                            strokeWidth={1.5}
                            strokeDasharray="2 5"
                            strokeLinecap="round"
                        />
                        <circle
                            cx={cx}
                            cy={padding.top}
                            r={2.2}
                            fill="#E7E4F3"
                        />
                    </g>
                );
            })}

            {points.map((point, index) => {
                const cx = centerX(index);
                const isActive = index === activeIndex;
                const inX = cx - 4.5;
                const outX = cx + 4.5;
                const inY = valueY(point.in);
                const outY = valueY(point.out);

                return (
                    <g key={`stem-${point.date}`} aria-hidden="true">
                        {point.in > 0 && (
                            <line
                                x1={inX}
                                x2={inX}
                                y1={baseline}
                                y2={inY}
                                stroke={CHART_IN}
                                strokeWidth={isActive ? 2.6 : 2}
                                strokeLinecap="round"
                                opacity={isActive ? 1 : 0.78}
                            />
                        )}
                        <circle
                            cx={inX}
                            cy={inY}
                            r={point.in > 0 ? (isActive ? 4.4 : 3.6) : 2.2}
                            fill={
                                point.in > 0 && isActive ? CHART_IN : '#FFFFFF'
                            }
                            stroke={CHART_IN}
                            strokeWidth={point.in > 0 ? 2 : 1.4}
                            opacity={point.in > 0 ? 1 : 0.35}
                        />

                        {point.out > 0 && (
                            <line
                                x1={outX}
                                x2={outX}
                                y1={baseline}
                                y2={outY}
                                stroke={CHART_OUT}
                                strokeWidth={isActive ? 2.6 : 2}
                                strokeLinecap="round"
                                opacity={isActive ? 1 : 0.82}
                            />
                        )}
                        <circle
                            cx={outX}
                            cy={outY}
                            r={point.out > 0 ? (isActive ? 4.4 : 3.6) : 2.2}
                            fill={
                                point.out > 0 && isActive
                                    ? CHART_OUT
                                    : '#FFFFFF'
                            }
                            stroke={CHART_OUT}
                            strokeWidth={point.out > 0 ? 2 : 1.4}
                            opacity={point.out > 0 ? 1 : 0.35}
                        />
                    </g>
                );
            })}

            {points.map((point, index) => {
                const isActive = index === activeIndex;

                return (
                    <text
                        key={`label-${point.date}`}
                        x={centerX(index)}
                        y={height - 6}
                        textAnchor="middle"
                        fontSize={9.5}
                        fontWeight={isActive ? 700 : 500}
                        fill={isActive ? '#14151A' : '#6B7280'}
                    >
                        {point.label}
                    </text>
                );
            })}

            {points.map((point, index) => (
                <g
                    key={`day-${point.date}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${point.label} (${point.date}): ${formatNumber(
                        point.in,
                    )} units in, ${formatNumber(point.out)} units out`}
                    className="cursor-pointer outline-none"
                    {...bindDay(index)}
                >
                    <title>
                        {point.label}: {formatNumber(point.in)} in,{' '}
                        {formatNumber(point.out)} out
                    </title>
                    <rect
                        x={centerX(index) - slot / 2}
                        y={0}
                        width={slot}
                        height={baseline + 24}
                        fill="transparent"
                    />
                </g>
            ))}

            <g aria-hidden="true">
                <rect
                    x={calloutX}
                    y={4}
                    width={calloutWidth}
                    height={22}
                    rx={11}
                    fill="#14151A"
                />
                <text
                    x={calloutX + calloutWidth / 2}
                    y={19}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={600}
                    fill="#FFFFFF"
                >
                    {calloutLabel}
                </text>
            </g>
        </svg>
    );
}

function HealthDonut({
    segments,
    total,
    activeIndex,
    onActiveIndexChange,
}: {
    segments: HealthSegment[];
    total: number;
    activeIndex: number | null;
    onActiveIndexChange: (index: number | null) => void;
}) {
    const radius = 44;
    let cumulative = 0;
    const visibleCount = segments.filter((segment) => segment.value > 0).length;
    const gap = visibleCount > 1 ? 1.4 : 0;
    const calloutPositions = [
        'left-0 top-2',
        'right-0 bottom-10',
        'bottom-0 left-1',
    ];

    return (
        <div className="relative mx-auto flex h-52 w-full max-w-[264px] items-center justify-center">
            <div className="relative h-[168px] w-[168px]">
                <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                    role="img"
                    aria-label={`Inventory health: ${formatNumber(
                        total,
                    )} products in total`}
                >
                    <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        fill="none"
                        stroke="#F1F0F8"
                        strokeWidth="18"
                    />
                    {total > 0 &&
                        segments.map((segment, index) => {
                            if (segment.value <= 0) {
                                return null;
                            }

                            const percent = (segment.value / total) * 100;
                            const offset = cumulative + gap / 2;
                            const dash = Math.max(percent - gap, 0.8);
                            cumulative += percent;
                            const isActive = activeIndex === index;
                            const isDimmed =
                                activeIndex !== null && !isActive;

                            return (
                                <circle
                                    key={segment.label}
                                    cx="60"
                                    cy="60"
                                    r={radius}
                                    fill="none"
                                    stroke={segment.color}
                                    strokeWidth="18"
                                    pathLength={100}
                                    strokeDasharray={`${dash} ${
                                        100 - dash
                                    }`}
                                    strokeDashoffset={-offset}
                                    opacity={isDimmed ? 0.35 : 1}
                                    className="cursor-pointer outline-none transition-opacity duration-200"
                                    onMouseEnter={() =>
                                        onActiveIndexChange(index)
                                    }
                                    onMouseLeave={() =>
                                        onActiveIndexChange(null)
                                    }
                                >
                                    <title>
                                        {segment.label}:{' '}
                                        {formatNumber(segment.value)}{' '}
                                        products (
                                        {Math.round(
                                            (segment.value / total) * 100,
                                        )}
                                        %)
                                    </title>
                                </circle>
                            );
                        })}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                    <span className="text-[28px] font-semibold tracking-[-0.03em] tabular-nums text-ink">
                        {formatNumber(total)}
                    </span>
                    <span className="mt-1 text-[11px] font-medium text-gray-500">
                        Products
                    </span>
                </div>
            </div>

            {segments.map((segment, index) => {
                const isEmpty = segment.value === 0;
                const isActive = activeIndex === index;
                const isDimmed = activeIndex !== null && !isActive;
                const percent =
                    total > 0
                        ? Math.round((segment.value / total) * 100)
                        : 0;

                return (
                    <span
                        key={segment.label}
                        className={
                            'pointer-events-none absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold tabular-nums shadow-soft backdrop-blur transition duration-200 ' +
                            (isEmpty
                                ? 'bg-white/90 text-gray-600 ring-1 ring-line '
                                : 'bg-ink/90 text-white ') +
                            (isActive
                                ? 'z-10 scale-105 shadow-[0_10px_24px_rgba(20,21,26,0.24)] '
                                : '') +
                            (isDimmed ? 'opacity-55 ' : '') +
                            calloutPositions[index]
                        }
                    >
                        <span
                            className={
                                'h-1.5 w-1.5 rounded-full ' + segment.dotClass
                            }
                            aria-hidden="true"
                        />
                        {segment.label} {percent}%
                    </span>
                );
            })}
        </div>
    );
}

function InsightOrb() {
    return (
        <div
            className="relative mx-auto flex h-24 w-24 items-center justify-center"
            aria-hidden="true"
        >
            <span className="absolute inset-0 rounded-full bg-brand-500/35 blur-2xl" />
            <span className="absolute inset-2 rounded-full bg-fuchsia-500/25 blur-xl" />
            <span className="relative block h-[74px] w-[74px] rounded-full bg-[radial-gradient(circle_at_32%_26%,#FBF8FF_0%,#E8D8FF_10%,#B994FF_26%,#8450FF_44%,#5A25DB_66%,#31108F_84%,#1A074F_100%)] shadow-[0_18px_38px_-12px_rgba(99,56,246,0.72),inset_-12px_-14px_24px_rgba(18,6,64,0.6),inset_8px_8px_18px_rgba(255,255,255,0.38)] ring-1 ring-white/30">
                <span className="absolute left-4 top-3 h-4 w-2.5 -rotate-[28deg] rounded-full bg-white/55 blur-[2.5px]" />
                <span className="absolute bottom-3 right-5 h-2 w-2 rounded-full bg-white/35 blur-[1px]" />
                <span className="absolute right-2 top-3 h-1.5 w-1.5 rounded-full bg-white/70" />
            </span>
            <SparkleIcon className="absolute right-1 top-0 h-3.5 w-3.5 text-brand-400" />
            <SparkleIcon className="absolute bottom-2 left-1 h-2.5 w-2.5 text-brand-300" />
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
    const { auth, timezone } = usePage().props;

    const [prompt, setPrompt] = useState('');
    const [listening, setListening] = useState(false);
    const [activeHealthIndex, setActiveHealthIndex] = useState<number | null>(
        null,
    );
    const promptInputRef = useRef<HTMLInputElement>(null);

    const now = new Date();
    const hour = Number(
        new Intl.DateTimeFormat('en-GB', {
            timeZone: timezone,
            hour: '2-digit',
            hour12: false,
        }).format(now),
    );
    const greeting =
        hour < 12
            ? 'Good morning'
            : hour < 18
              ? 'Good afternoon'
              : 'Good evening';
    const formattedDate = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    }).format(now);
    const firstName = (auth.user.name.split(' ')[0] ?? 'there').trim();

    const weekIn = movementTrend.reduce((total, point) => total + point.in, 0);
    const weekOut = movementTrend.reduce((total, point) => total + point.out, 0);

    const healthSegments: HealthSegment[] = [
        {
            label: 'Healthy',
            value: health.healthy,
            color: HEALTHY_COLOR,
            dotClass: 'bg-emerald-500',
        },
        {
            label: 'Low stock',
            value: health.low,
            color: LOW_COLOR,
            dotClass: 'bg-amber-500',
        },
        {
            label: 'Out of stock',
            value: health.out,
            color: OUT_COLOR,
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
            href: route('products.index'),
            anchor: false,
            ariaLabel: 'View products',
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
            href: route('products.index'),
            anchor: false,
            ariaLabel: 'View products',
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
            href: '#low-stock',
            anchor: true,
            ariaLabel: 'Jump to low-stock items',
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
            href: route('products.index'),
            anchor: false,
            ariaLabel: 'View products',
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

    const submitPrompt = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const query = prompt.trim();

        if (query === '') {
            return;
        }

        const lower = query.toLowerCase();

        if (
            lower.includes('restock') ||
            lower.includes('low') ||
            lower.includes('alert') ||
            lower.includes('reorder')
        ) {
            setPrompt('');
            document.getElementById('low-stock')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
            return;
        }

        if (
            lower.includes('csv') ||
            lower.includes('export') ||
            lower.includes('download')
        ) {
            window.location.href = route('stock-logs.export');
            return;
        }

        if (
            lower.includes('history') ||
            lower.includes('movement') ||
            lower.includes('log')
        ) {
            setPrompt('');
            router.visit(route('stock-logs.index'));
            return;
        }

        setPrompt('');
        router.get(route('products.index'), { search: query });
    };

    const startVoice = () => {
        const speechWindow = window as unknown as {
            SpeechRecognition?: SpeechRecognitionConstructor;
            webkitSpeechRecognition?: SpeechRecognitionConstructor;
        };
        const Recognition =
            speechWindow.SpeechRecognition ??
            speechWindow.webkitSpeechRecognition;

        if (!Recognition) {
            promptInputRef.current?.focus();
            return;
        }

        try {
            const recognition = new Recognition();
            recognition.lang = 'en-US';
            recognition.interimResults = false;
            recognition.onresult = (event: SpeechResultEvent) => {
                const transcript =
                    event.results[0]?.[0]?.transcript ?? '';

                if (transcript !== '') {
                    setPrompt(transcript);
                }
            };
            recognition.onend = () => setListening(false);
            recognition.onerror = () => setListening(false);
            setListening(true);
            recognition.start();
        } catch {
            setListening(false);
            promptInputRef.current?.focus();
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                        <h1 className="page-title">Dashboard</h1>
                        <p className="page-subtitle">
                            {greeting}, {firstName}. Here&apos;s your inventory
                            on {formattedDate}.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 self-start xl:self-auto">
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
                    {cards.map((card) => {
                        const triggerClass =
                            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-50 hover:text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1';

                        return (
                            <div
                                key={card.name}
                                className="panel p-5 transition-shadow duration-200 hover:shadow-soft"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span
                                        className={
                                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ' +
                                            card.iconClass
                                        }
                                    >
                                        {card.icon}
                                    </span>
                                    <p className="text-[13px] font-semibold text-ink">
                                        {card.name}
                                    </p>
                                    {card.anchor ? (
                                        <a
                                            href={card.href}
                                            className={
                                                'ms-auto ' + triggerClass
                                            }
                                            aria-label={card.ariaLabel}
                                            title={card.ariaLabel}
                                        >
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                        </a>
                                    ) : (
                                        <Link
                                            href={card.href}
                                            className={
                                                'ms-auto ' + triggerClass
                                            }
                                            aria-label={card.ariaLabel}
                                            title={card.ariaLabel}
                                        >
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                        </Link>
                                    )}
                                </div>
                                <p className="mt-4 truncate text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">
                                    {card.value}
                                </p>
                                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                                    <span
                                        className={
                                            'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 ' +
                                            card.pillClass
                                        }
                                    >
                                        {card.pill}
                                    </span>
                                    <p className="text-[11px] text-gray-500">
                                        {card.helper}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                                title="View stock history"
                            >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        <div className="mt-3 flex items-center gap-4 text-[11px] font-medium text-gray-600">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2 w-2 rounded-full bg-brand-600"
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
                        <div className="mt-2 flex flex-1 items-center justify-center">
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
                        <div className="mt-3 flex flex-1 items-center justify-center">
                            <HealthDonut
                                segments={healthSegments}
                                total={healthTotal}
                                activeIndex={activeHealthIndex}
                                onActiveIndexChange={setActiveHealthIndex}
                            />
                        </div>
                        <ul className="-mx-1.5 mt-1 space-y-0.5">
                            {healthSegments.map((segment, index) => {
                                const percent =
                                    healthTotal > 0
                                        ? Math.round(
                                              (segment.value /
                                                  healthTotal) *
                                                  100,
                                          )
                                        : 0;
                                const isActive = activeHealthIndex === index;

                                return (
                                    <li
                                        key={segment.label}
                                        tabIndex={0}
                                        onMouseEnter={() =>
                                            setActiveHealthIndex(index)
                                        }
                                        onMouseLeave={() =>
                                            setActiveHealthIndex(null)
                                        }
                                        onFocus={() =>
                                            setActiveHealthIndex(index)
                                        }
                                        onBlur={() =>
                                            setActiveHealthIndex(null)
                                        }
                                        aria-label={`${segment.label}: ${formatNumber(
                                            segment.value,
                                        )} products, ${percent}%`}
                                        className={
                                            'flex items-center justify-between gap-3 rounded-full px-1.5 py-1.5 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-500/50 ' +
                                            (isActive
                                                ? 'bg-canvas'
                                                : 'hover:bg-canvas/70')
                                        }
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
                                            <span className="font-semibold tabular-nums text-ink">
                                                {formatNumber(segment.value)}
                                            </span>
                                            <span className="w-9 text-right text-[11px] font-medium tabular-nums text-gray-500">
                                                {percent}%
                                            </span>
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    <section className="panel flex flex-col p-5 md:col-span-2 xl:col-span-1">
                        <div>
                            <h2 className="card-title">Stock by Category</h2>
                            <p className="card-subtitle">
                                Units on hand by category
                            </p>
                        </div>

                        {topCategories.length === 0 ? (
                            <p className="mt-4 text-xs text-gray-500">
                                Add products with stock to see a category
                                breakdown.
                            </p>
                        ) : (
                            <ul className="mt-5 space-y-5">
                                {topCategories.map((category) => {
                                    const filledSegments =
                                        category.stock > 0
                                            ? Math.max(
                                                  1,
                                                  Math.min(
                                                      CATEGORY_SEGMENTS,
                                                      Math.round(
                                                          (category.stock /
                                                              maxCategoryStock) *
                                                              CATEGORY_SEGMENTS,
                                                      ),
                                                  ),
                                              )
                                            : 0;

                                    return (
                                        <li
                                            key={category.name}
                                            tabIndex={0}
                                            title={`${category.name}: ${formatNumber(
                                                category.stock,
                                            )} units on hand`}
                                            aria-label={`${category.name}: ${formatNumber(
                                                category.stock,
                                            )} units on hand`}
                                            className="group rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                                        >
                                            <div className="flex items-center justify-between gap-3 text-[13px]">
                                                <span className="truncate font-medium text-gray-700 group-hover:text-ink">
                                                    {category.name}
                                                </span>
                                                <span className="shrink-0 tabular-nums text-gray-600">
                                                    <span className="font-semibold text-ink">
                                                        {formatNumber(
                                                            category.stock,
                                                        )}
                                                    </span>{' '}
                                                    <span className="text-[11px] text-gray-500">
                                                        units
                                                    </span>
                                                </span>
                                            </div>
                                            <div
                                                className="mt-2 flex h-3 w-full items-center gap-[3px]"
                                                aria-hidden="true"
                                            >
                                                {Array.from({
                                                    length: CATEGORY_SEGMENTS,
                                                }).map((_, index) => (
                                                    <span
                                                        key={index}
                                                        className={
                                                            'h-full flex-1 rounded-full transition-colors ' +
                                                            (index <
                                                            filledSegments
                                                                ? 'bg-brand-500 group-hover:bg-brand-600'
                                                                : 'bg-[#ECECF4]')
                                                        }
                                                    />
                                                ))}
                                            </div>
                                        </li>
                                    );
                                })}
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
                                <table className="w-full min-w-[560px] text-sm">
                                    <thead>
                                        <tr className="border-y border-line/80 bg-canvas/50">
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
                                                className="group transition-colors hover:bg-brand-50/40 focus-within:bg-brand-50/40"
                                            >
                                                <td className="td">
                                                    <div className="flex items-center gap-3">
                                                        <ProductThumbnail
                                                            name={product.name}
                                                            src={
                                                                product.image_url
                                                            }
                                                            className="h-9 w-9 rounded-lg"
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="text-[13px] font-semibold text-ink">
                                                                {product.name}
                                                            </div>
                                                            <div className="mt-0.5 text-[11px] text-gray-500">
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
                                                <td className="td whitespace-nowrap tabular-nums text-gray-600">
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
                                                        className="inline-flex items-center rounded-full border border-brand-200/80 bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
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
                            <div className="flex items-center gap-2">
                                <span
                                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600"
                                    aria-hidden="true"
                                >
                                    <SparkleIcon className="h-3.5 w-3.5" />
                                </span>
                                <h2 className="card-title">
                                    Inventory Insight
                                </h2>
                            </div>
                            <span
                                className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400"
                                aria-hidden="true"
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path d="M10 5.5a1.25 1.25 0 110 2.5 1.25 1.25 0 010-2.5zm0 3.25a1.25 1.25 0 110 2.5 1.25 1.25 0 010-2.5zm0 3.25a1.25 1.25 0 110 2.5 1.25 1.25 0 010-2.5z" />
                                </svg>
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
                            <InsightOrb />
                            <p className="mt-2 text-sm font-semibold text-ink">
                                {greeting}, {firstName}
                            </p>
                            <p className="mt-1 max-w-[17rem] text-xs leading-5 text-gray-500">
                                {summary.lowStockCount > 0
                                    ? `${formatNumber(
                                          summary.lowStockCount,
                                      )} ${
                                          summary.lowStockCount === 1
                                              ? 'product needs'
                                              : 'products need'
                                      } restocking. Review low-stock items before they run out.`
                                    : `All ${formatNumber(
                                          summary.totalProducts,
                                      )} products are above minimum stock. ${formatNumber(
                                          summary.totalStockUnits,
                                      )} units are on hand.`}
                            </p>
                            <div className="mx-auto mt-3 flex max-w-[15rem] flex-wrap justify-center gap-1.5">
                                <a
                                    href="#low-stock"
                                    className="whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
                                >
                                    Low-stock items
                                </a>
                                <Link
                                    href={route('stock-logs.index')}
                                    className="whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
                                >
                                    Stock history
                                </Link>
                                <Link
                                    href={route('products.index')}
                                    className="whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
                                >
                                    Browse products
                                </Link>
                                <a
                                    href={route('stock-logs.export')}
                                    className="whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
                                >
                                    Export CSV
                                </a>
                            </div>
                        </div>

                        <form
                            onSubmit={submitPrompt}
                            className="mt-3 flex items-center gap-1 rounded-full border border-line bg-canvas/70 py-1.5 pl-1.5 pr-1.5 shadow-sm transition focus-within:border-brand-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-500/15"
                        >
                            <a
                                href={route('stock-logs.export')}
                                title="Export stock history CSV"
                                aria-label="Export stock history CSV"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-white hover:text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.7}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M13.5 6.5l-5.1 5.1a2 2 0 01-2.8-2.8l5.4-5.4a3.2 3.2 0 014.5 4.5l-5.4 5.4a4.4 4.4 0 01-6.2-6.2l4.9-4.9" />
                                </svg>
                            </a>
                            <label
                                htmlFor="insight-prompt"
                                className="sr-only"
                            >
                                Ask about your inventory
                            </label>
                            <input
                                id="insight-prompt"
                                ref={promptInputRef}
                                type="text"
                                value={prompt}
                                onChange={(event) =>
                                    setPrompt(event.target.value)
                                }
                                placeholder="Ask about inventory..."
                                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] text-ink placeholder:text-gray-500 focus:ring-0"
                            />
                            <button
                                type="button"
                                onClick={startVoice}
                                title={
                                    listening
                                        ? 'Listening...'
                                        : 'Dictate a question'
                                }
                                aria-label={
                                    listening
                                        ? 'Listening for voice input'
                                        : 'Dictate a question'
                                }
                                className={
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-brand-500 ' +
                                    (listening
                                        ? 'bg-rose-50 text-rose-600'
                                        : 'text-gray-400 hover:bg-white hover:text-brand-600')
                                }
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.7}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M10 12.5a3 3 0 003-3v-4a3 3 0 10-6 0v4a3 3 0 003 3zM5.5 9.5v.25a4.5 4.5 0 009 0V9.5M10 14.5v2.5m-2.5 0h5" />
                                </svg>
                            </button>
                            <button
                                type="submit"
                                disabled={prompt.trim() === ''}
                                title="Send"
                                aria-label="Send question"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <svg
                                    className="h-3.5 w-3.5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M10 17a.75.75 0 01-.75-.75V5.56L5.53 9.28a.75.75 0 01-1.06-1.06l5-5a.75.75 0 011.06 0l5 5a.75.75 0 11-1.06 1.06l-3.72-3.72v10.69A.75.75 0 0110 17z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </button>
                        </form>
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
                        <p className="px-5 pb-8 text-center text-xs text-gray-500">
                            No stock movements have been recorded yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[780px] text-sm">
                                <thead>
                                    <tr className="border-y border-line/80 bg-canvas/50">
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
                                            className="transition-colors hover:bg-brand-50/40"
                                        >
                                            <td className="td">
                                                <div className="text-[13px] font-semibold text-ink">
                                                    {log.product?.name}
                                                </div>
                                                <div className="mt-0.5 font-mono text-[11px] text-gray-500">
                                                    {log.product?.sku}
                                                </div>
                                            </td>
                                            <td className="td whitespace-nowrap">
                                                <TypeBadge type={log.type} />
                                            </td>
                                            <td
                                                className={
                                                    'td whitespace-nowrap text-right font-semibold tabular-nums ' +
                                                    (log.type === 'in'
                                                        ? 'text-emerald-600'
                                                        : 'text-rose-600')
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
                                            <td className="td whitespace-nowrap text-right tabular-nums">
                                                {formatNumber(log.stock_after)}
                                            </td>
                                            <td className="td whitespace-nowrap">
                                                {log.user?.name}
                                            </td>
                                            <td className="td whitespace-nowrap text-right text-xs text-gray-500">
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
