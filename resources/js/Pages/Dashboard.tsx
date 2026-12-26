import ProductThumbnail from '@/Components/ProductThumbnail';
import StockBadge from '@/Components/StockBadge';
import TypeBadge from '@/Components/TypeBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { consumeAuthMorph } from '@/lib/authMorph';
import { formatDateTime, formatPrice, formatSignedQuantity } from '@/lib/format';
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

const CHART_IN = '#5e72e4';
const CHART_OUT = '#f5365c';
const HEALTHY_COLOR = '#2dce89';
const LOW_COLOR = '#fb6340';
const OUT_COLOR = '#f5365c';

const CATEGORY_GRADIENTS = [
    'from-[#1171ef] to-[#11cdef]',
    'from-[#5e72e4] to-[#825ee4]',
    'from-[#2dce89] to-[#2dcecc]',
    'from-[#fb6340] to-[#fbb140]',
    'from-[#f5365c] to-[#f56036]',
    'from-[#212229] to-[#344767]',
];

const numberFormat = new Intl.NumberFormat('en-US');

function formatNumber(value: number): string {
    return numberFormat.format(value);
}

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
    if (coords.length === 0) {
        return '';
    }
    if (coords.length === 1) {
        return `M ${coords[0].x} ${coords[0].y}`;
    }

    let path = `M ${coords[0].x} ${coords[0].y}`;

    for (let i = 0; i < coords.length - 1; i++) {
        const current = coords[i];
        const next = coords[i + 1];
        const midX = (current.x + next.x) / 2;
        path += ` C ${midX} ${current.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }

    return path;
}

function GradientMovementChart({ points }: { points: MovementPoint[] }) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    if (points.length === 0) {
        return (
            <div className="flex h-60 items-center justify-center text-xs text-argon-muted">
                No movement data for this week yet.
            </div>
        );
    }

    const width = 560;
    const height = 250;
    const padding = { top: 32, right: 18, bottom: 28, left: 36 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    const baseline = padding.top + innerHeight;

    const maxValue = Math.max(
        4,
        ...points.map((point) => Math.max(point.in, point.out)),
    );
    const niceMax = Math.ceil(maxValue / 4) * 4;
    const stepX = points.length > 1 ? innerWidth / (points.length - 1) : 0;

    const getX = (index: number) =>
        points.length > 1
            ? padding.left + stepX * index
            : padding.left + innerWidth / 2;
    const getY = (value: number) =>
        baseline - (value / niceMax) * innerHeight;

    const inCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.in) }));
    const outCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.out) }));

    const inLinePath = buildSmoothPath(inCoords);
    const outLinePath = buildSmoothPath(outCoords);

    const inAreaPath = `${inLinePath} L ${inCoords[inCoords.length - 1].x} ${baseline} L ${inCoords[0].x} ${baseline} Z`;
    const outAreaPath = `${outLinePath} L ${outCoords[outCoords.length - 1].x} ${baseline} L ${outCoords[0].x} ${baseline} Z`;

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
    const activeX = getX(activeIndex);

    const tooltipText =
        activePoint.in === 0 && activePoint.out === 0
            ? `${activePoint.label}: No movement`
            : `${activePoint.label}: ${formatNumber(activePoint.in)} in · ${formatNumber(activePoint.out)} out`;

    const tooltipWidth = Math.min(200, Math.max(100, tooltipText.length * 5.6 + 24));
    const tooltipX = Math.max(
        padding.left,
        Math.min(width - padding.right - tooltipWidth, activeX - tooltipWidth / 2),
    );

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
        value: Math.round(niceMax * ratio),
        y: baseline - innerHeight * ratio,
    }));

    const bindDay = (index: number) => ({
        onMouseEnter: (_event: MouseEvent<SVGGElement>) => setHoveredIndex(index),
        onMouseLeave: (_event: MouseEvent<SVGGElement>) => setHoveredIndex(null),
        onFocus: (_event: FocusEvent<SVGGElement>) => setHoveredIndex(index),
        onBlur: (_event: FocusEvent<SVGGElement>) => setHoveredIndex(null),
    });

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full overflow-visible"
            role="group"
            aria-label="Stock in and stock out over the last seven days"
        >
            <defs>
                <linearGradient id="argonInFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_IN} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={CHART_IN} stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="argonOutFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_OUT} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={CHART_OUT} stopOpacity="0.0" />
                </linearGradient>
            </defs>

            {yTicks.map((tick) => (
                <g key={tick.value}>
                    <line
                        x1={padding.left}
                        x2={width - padding.right}
                        y1={tick.y}
                        y2={tick.y}
                        stroke="#e9ecef"
                        strokeDasharray="4 4"
                        strokeWidth={1}
                    />
                    <text
                        x={padding.left - 8}
                        y={tick.y + 3}
                        textAnchor="end"
                        fontSize={10}
                        fill="#8392ab"
                    >
                        {formatNumber(tick.value)}
                    </text>
                </g>
            ))}

            <line
                x1={activeX}
                x2={activeX}
                y1={padding.top}
                y2={baseline}
                stroke="#11cdef"
                strokeDasharray="3 3"
                strokeWidth={1.25}
                opacity={0.7}
            />

            <path d={inAreaPath} fill="url(#argonInFill)" />
            <path d={outAreaPath} fill="url(#argonOutFill)" />

            <path
                d={inLinePath}
                fill="none"
                stroke={CHART_IN}
                strokeWidth={2.75}
                strokeLinecap="round"
            />
            <path
                d={outLinePath}
                fill="none"
                stroke={CHART_OUT}
                strokeWidth={2.5}
                strokeLinecap="round"
            />

            {points.map((point, index) => {
                const isActive = index === activeIndex;
                return (
                    <g key={`dots-${point.date}`} aria-hidden="true">
                        <circle
                            cx={inCoords[index].x}
                            cy={inCoords[index].y}
                            r={isActive ? 5 : 3}
                            fill={isActive ? CHART_IN : '#ffffff'}
                            stroke={CHART_IN}
                            strokeWidth={2}
                        />
                        <circle
                            cx={outCoords[index].x}
                            cy={outCoords[index].y}
                            r={isActive ? 5 : 3}
                            fill={isActive ? CHART_OUT : '#ffffff'}
                            stroke={CHART_OUT}
                            strokeWidth={2}
                        />
                        <text
                            x={getX(index)}
                            y={height - 6}
                            textAnchor="middle"
                            fontSize={10.5}
                            fontWeight={isActive ? 700 : 500}
                            fill={isActive ? '#344767' : '#8392ab'}
                        >
                            {point.label}
                        </text>
                    </g>
                );
            })}

            {points.map((point, index) => {
                const hitWidth =
                    points.length > 1 ? innerWidth / points.length : innerWidth;
                return (
                    <g
                        key={`hit-${point.date}`}
                        tabIndex={0}
                        role="button"
                        aria-label={`${point.label} (${point.date}): ${formatNumber(point.in)} units in, ${formatNumber(point.out)} units out`}
                        className="cursor-pointer outline-none"
                        {...bindDay(index)}
                    >
                        <rect
                            x={getX(index) - hitWidth / 2}
                            y={padding.top}
                            width={hitWidth}
                            height={innerHeight + 24}
                            fill="transparent"
                        />
                    </g>
                );
            })}

            <g aria-hidden="true">
                <rect
                    x={tooltipX}
                    y={2}
                    width={tooltipWidth}
                    height={22}
                    rx={8}
                    fill="#172b4d"
                />
                <text
                    x={tooltipX + tooltipWidth / 2}
                    y={16.5}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={600}
                    fill="#ffffff"
                >
                    {tooltipText}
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
    const radius = 42;
    let cumulative = 0;
    const visibleCount = segments.filter((segment) => segment.value > 0).length;
    const gap = visibleCount > 1 ? 1.5 : 0;

    return (
        <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
            <svg
                viewBox="0 0 120 120"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label={`Inventory health: ${formatNumber(total)} products in total`}
            >
                <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="16"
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
                        const isDimmed = activeIndex !== null && !isActive;

                        return (
                            <circle
                                key={segment.label}
                                cx="60"
                                cy="60"
                                r={radius}
                                fill="none"
                                stroke={segment.color}
                                strokeWidth="16"
                                pathLength={100}
                                strokeDasharray={`${dash} ${100 - dash}`}
                                strokeDashoffset={-offset}
                                opacity={isDimmed ? 0.35 : 1}
                                className="cursor-pointer outline-none transition-opacity duration-200"
                                onMouseEnter={() => onActiveIndexChange(index)}
                                onMouseLeave={() => onActiveIndexChange(null)}
                            >
                                <title>
                                    {segment.label}:{' '}
                                    {formatNumber(segment.value)} products (
                                    {Math.round((segment.value / total) * 100)}%)
                                </title>
                            </circle>
                        );
                    })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                <span className="text-2xl font-bold tabular-nums text-white">
                    {formatNumber(total)}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-white/70">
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
    const { auth, timezone, priceUnit } = usePage().props;
    const [morphOrigin] = useState(() => consumeAuthMorph());
    const isMorphing = morphOrigin !== null;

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
            dotClass: 'bg-argon-success',
        },
        {
            label: 'Low stock',
            value: health.low,
            color: LOW_COLOR,
            dotClass: 'bg-argon-warning',
        },
        {
            label: 'Out of stock',
            value: health.out,
            color: OUT_COLOR,
            dotClass: 'bg-argon-error',
        },
    ];

    const healthTotal = health.healthy + health.low + health.out;

    const cards = [
        {
            name: 'Total Products',
            value: formatNumber(summary.totalProducts),
            highlight: `${formatNumber(summary.categoryCount)}`,
            highlightClass: 'text-argon-info',
            helper:
                summary.categoryCount === 1
                    ? 'category in catalog'
                    : 'categories in catalog',
            gradient: 'from-[#1171ef] to-[#11cdef]',
            href: route('products.index'),
            anchor: false,
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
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
            highlight: `${formatNumber(health.healthy)}`,
            highlightClass: 'text-argon-success',
            helper: 'healthy items on hand',
            gradient: 'from-[#f5365c] to-[#f56036]',
            href: route('products.index'),
            anchor: false,
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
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
            highlight:
                summary.lowStockCount > 0 ? 'Needs attention' : 'All clear',
            highlightClass:
                summary.lowStockCount > 0
                    ? 'text-argon-error'
                    : 'text-argon-success',
            helper: `${formatNumber(health.low)} low · ${formatNumber(health.out)} out`,
            gradient:
                summary.lowStockCount > 0
                    ? 'from-[#fb6340] to-[#fbb140]'
                    : 'from-[#2dce89] to-[#2dcecc]',
            href: '#low-stock',
            anchor: true,
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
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
            value: formatPrice(summary.totalStockValue, priceUnit),
            highlight: priceUnit,
            highlightClass: 'text-argon-primary',
            helper: 'units × unit price',
            gradient: 'from-[#5e72e4] to-[#825ee4]',
            href: route('products.index'),
            anchor: false,
            icon: (
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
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
                const transcript = event.results[0]?.[0]?.transcript ?? '';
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

    const morphCardStyle = (delayMs: number) =>
        isMorphing ? { animationDelay: `${delayMs}ms` } : undefined;

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="space-y-6">
                {/* Banner Heading */}
                <div
                    className={
                        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ' +
                        (isMorphing ? 'morph-card' : '')
                    }
                    style={morphCardStyle(40)}
                >
                    <div>
                        <h1 className="page-title">
                            {greeting}, {firstName}
                        </h1>
                        <p className="page-subtitle">
                            Here&apos;s your inventory overview for{' '}
                            {formattedDate}.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                        <Link
                            href={route('stock-logs.index')}
                            className="banner-ghost-pill"
                        >
                            Stock history
                        </Link>
                        <Link
                            href={route('products.index')}
                            className="banner-pill"
                        >
                            Manage products
                        </Link>
                    </div>
                </div>

                {/* Argon DetailedStatisticsCard Row */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card, index) => {
                        const cardBody = (
                            <div
                                className={
                                    'panel p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-dropdown ' +
                                    (isMorphing ? 'morph-card' : '')
                                }
                                style={morphCardStyle(90 + index * 60)}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-argon-text">
                                            {card.name}
                                        </p>
                                        <p className="mt-1.5 truncate text-[22px] font-bold leading-snug tabular-nums text-ink">
                                            {card.value}
                                        </p>
                                    </div>
                                    <span
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${card.gradient} text-white shadow-argon`}
                                    >
                                        {card.icon}
                                    </span>
                                </div>
                                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                                    <span
                                        className={`font-bold ${card.highlightClass}`}
                                    >
                                        {card.highlight}
                                    </span>
                                    <span className="text-argon-text">
                                        {card.helper}
                                    </span>
                                </p>
                            </div>
                        );

                        return card.anchor ? (
                            <a
                                key={card.name}
                                href={card.href}
                                className="block rounded-2xl focus:outline-none focus:ring-2 focus:ring-argon-info"
                            >
                                {cardBody}
                            </a>
                        ) : (
                            <Link
                                key={card.name}
                                href={card.href}
                                className="block rounded-2xl focus:outline-none focus:ring-2 focus:ring-argon-info"
                            >
                                {cardBody}
                            </Link>
                        );
                    })}
                </div>

                {/* Argon 7/5 Charts & Health Row */}
                <div className="grid gap-6 lg:grid-cols-12">
                    <section
                        className={
                            'panel flex flex-col p-5 lg:col-span-7 ' +
                            (isMorphing ? 'morph-card' : '')
                        }
                        style={morphCardStyle(320)}
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="card-title">
                                    Stock Movement Overview
                                </h2>
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-argon-text">
                                    <span className="font-bold text-argon-success">
                                        ↑ {formatNumber(weekIn)} in
                                    </span>
                                    <span>·</span>
                                    <span className="font-bold text-argon-error">
                                        ↓ {formatNumber(weekOut)} out
                                    </span>
                                    <span>over the last 7 days</span>
                                </p>
                            </div>
                            <Link
                                href={route('stock-logs.index')}
                                className="ghost-pill !px-3 !py-1.5"
                            >
                                View history
                            </Link>
                        </div>

                        <div className="mt-3 flex items-center gap-4 text-[11px] font-bold uppercase tracking-wide text-argon-muted">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2.5 w-2.5 rounded-full bg-argon-primary"
                                    aria-hidden="true"
                                />
                                Stock In
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="h-2.5 w-2.5 rounded-full bg-argon-error"
                                    aria-hidden="true"
                                />
                                Stock Out
                            </span>
                        </div>

                        <div className="mt-4 flex flex-1 items-center">
                            <GradientMovementChart points={movementTrend} />
                        </div>
                    </section>

                    <section
                        className={
                            'relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#172b4d] via-[#1a2f56] to-[#111c44] p-5 text-white shadow-soft lg:col-span-5 ' +
                            (isMorphing ? 'morph-card' : '')
                        }
                        style={morphCardStyle(370)}
                    >
                        <span
                            className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-argon-info/20 blur-2xl"
                            aria-hidden="true"
                        />
                        <div className="relative flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-[15px] font-bold text-white">
                                    Inventory Health
                                </h2>
                                <p className="mt-0.5 text-xs text-white/70">
                                    {summary.lowStockCount > 0
                                        ? `${formatNumber(summary.lowStockCount)} ${
                                              summary.lowStockCount === 1
                                                  ? 'product needs'
                                                  : 'products need'
                                          } restocking.`
                                        : 'Every product is above minimum stock.'}
                                </p>
                            </div>
                            <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-argon-info">
                                Live
                            </span>
                        </div>

                        <div className="relative my-3 flex flex-col items-center gap-4 sm:flex-row">
                            <HealthDonut
                                segments={healthSegments}
                                total={healthTotal}
                                activeIndex={activeHealthIndex}
                                onActiveIndexChange={setActiveHealthIndex}
                            />

                            <ul className="w-full flex-1 space-y-2">
                                {healthSegments.map((segment, index) => {
                                    const percent =
                                        healthTotal > 0
                                            ? Math.round(
                                                  (segment.value / healthTotal) *
                                                      100,
                                              )
                                            : 0;
                                    const isActive =
                                        activeHealthIndex === index;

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
                                            className={
                                                'flex items-center justify-between rounded-xl px-3 py-2 text-xs outline-none transition ' +
                                                (isActive
                                                    ? 'bg-white/15'
                                                    : 'bg-white/5 hover:bg-white/10')
                                            }
                                        >
                                            <span className="flex items-center gap-2 text-white/90">
                                                <span
                                                    className={`h-2 w-2 rounded-full ${segment.dotClass}`}
                                                    aria-hidden="true"
                                                />
                                                {segment.label}
                                            </span>
                                            <span className="font-bold tabular-nums text-white">
                                                {formatNumber(segment.value)}{' '}
                                                <span className="font-normal text-white/60">
                                                    ({percent}%)
                                                </span>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="relative mt-auto space-y-3 pt-2">
                            <div className="flex flex-wrap gap-1.5">
                                <a
                                    href="#low-stock"
                                    className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                                >
                                    Low-stock items
                                </a>
                                <Link
                                    href={route('products.index')}
                                    className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                                >
                                    Browse catalog
                                </Link>
                                <a
                                    href={route('stock-logs.export')}
                                    className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                                >
                                    Export CSV
                                </a>
                            </div>

                            <form
                                onSubmit={submitPrompt}
                                className="flex items-center gap-1.5 rounded-xl bg-white/10 p-1.5 ring-1 ring-white/15 focus-within:bg-white/15 focus-within:ring-argon-info"
                            >
                                <label
                                    htmlFor="insight-prompt"
                                    className="sr-only"
                                >
                                    Quick inventory jump
                                </label>
                                <input
                                    id="insight-prompt"
                                    ref={promptInputRef}
                                    type="text"
                                    value={prompt}
                                    onChange={(event) =>
                                        setPrompt(event.target.value)
                                    }
                                    placeholder="Jump to SKU, export, or restock..."
                                    className="min-w-0 flex-1 border-0 bg-transparent px-2 py-1 text-xs text-white placeholder:text-white/60 focus:ring-0"
                                />
                                <button
                                    type="button"
                                    onClick={startVoice}
                                    aria-label={
                                        listening
                                            ? 'Listening for voice input'
                                            : 'Dictate a query'
                                    }
                                    className={
                                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ' +
                                        (listening
                                            ? 'bg-argon-error text-white'
                                            : 'text-white/75 hover:bg-white/10 hover:text-white')
                                    }
                                >
                                    <svg
                                        className="h-3.5 w-3.5"
                                        viewBox="0 0 20 20"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    >
                                        <path d="M10 12.5a3 3 0 003-3v-4a3 3 0 10-6 0v4a3 3 0 003 3zM5.5 9.5v.25a4.5 4.5 0 009 0V9.5M10 14.5v2.5m-2.5 0h5" />
                                    </svg>
                                </button>
                                <button
                                    type="submit"
                                    disabled={prompt.trim() === ''}
                                    aria-label="Go"
                                    className="flex h-7 shrink-0 items-center justify-center rounded-lg bg-argon-info px-2.5 text-[11px] font-bold text-argon-navy transition hover:bg-[#3ad8f5] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Go
                                </button>
                            </form>
                        </div>
                    </section>
                </div>

                {/* Argon 8/4 Tables & CategoriesList Row */}
                <div className="grid gap-6 lg:grid-cols-12">
                    <section
                        id="low-stock"
                        className={
                            'panel scroll-mt-24 overflow-hidden lg:col-span-8 ' +
                            (isMorphing ? 'morph-card' : '')
                        }
                        style={morphCardStyle(420)}
                    >
                        <div className="flex items-center justify-between gap-3 px-5 py-4">
                            <div>
                                <h2 className="card-title">Low-Stock Items</h2>
                                <p className="card-subtitle">
                                    Products at or below their minimum stock
                                    level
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
                            <div className="flex flex-col items-center border-t border-line px-5 py-10 text-center">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b0eed3]/70 text-[#1aae6f]">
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
                                <p className="mt-3 text-xs font-semibold text-argon-text">
                                    All products are above their minimum stock
                                    level.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[540px] text-sm">
                                    <thead>
                                        <tr className="border-y border-line bg-canvas/80">
                                            <th scope="col" className="th">
                                                Product
                                            </th>
                                            <th scope="col" className="th">
                                                Stock
                                            </th>
                                            <th scope="col" className="th">
                                                Min. Stock
                                            </th>
                                            <th
                                                scope="col"
                                                className="th text-right"
                                            >
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line">
                                        {lowStockProducts.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="transition-colors hover:bg-canvas/70"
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
                                                            <div className="text-[13px] font-bold text-ink">
                                                                {product.name}
                                                            </div>
                                                            <div className="mt-0.5 text-[11px] text-argon-muted">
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
                                                <td className="td whitespace-nowrap font-semibold tabular-nums text-ink">
                                                    {formatNumber(
                                                        product.min_stock,
                                                    )}{' '}
                                                    <span className="font-normal text-argon-muted">
                                                        {product.unit}
                                                    </span>
                                                </td>
                                                <td className="td whitespace-nowrap text-right">
                                                    <Link
                                                        href={route(
                                                            'products.index',
                                                            {
                                                                search: product.sku,
                                                            },
                                                        )}
                                                        className="inline-flex items-center rounded-lg bg-argon-primary/10 px-3 py-1.5 text-[11px] font-bold text-argon-primary transition hover:bg-argon-primary hover:text-white focus:outline-none focus:ring-2 focus:ring-argon-primary"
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

                    {/* Argon CategoriesList */}
                    <section
                        className={
                            'panel flex flex-col p-5 lg:col-span-4 ' +
                            (isMorphing ? 'morph-card' : '')
                        }
                        style={morphCardStyle(470)}
                    >
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                                <h2 className="card-title">Categories</h2>
                                <p className="card-subtitle">
                                    Units on hand by category
                                </p>
                            </div>
                            <Link
                                href={route('products.index')}
                                className="text-xs font-bold text-argon-primary hover:underline"
                            >
                                See all
                            </Link>
                        </div>

                        {categoryStock.length === 0 ? (
                            <p className="my-auto py-8 text-center text-xs text-argon-muted">
                                Add products with stock to see categories.
                            </p>
                        ) : (
                            <ul className="space-y-3">
                                {categoryStock.map((category, index) => {
                                    const gradient =
                                        CATEGORY_GRADIENTS[
                                            index % CATEGORY_GRADIENTS.length
                                        ];

                                    return (
                                        <li
                                            key={category.name}
                                            className="group flex items-center justify-between gap-3 rounded-xl py-1 transition"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white shadow-sm`}
                                                    aria-hidden="true"
                                                >
                                                    <svg
                                                        className="h-4 w-4"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate text-[13px] font-bold text-ink">
                                                        {category.name}
                                                    </p>
                                                    <p className="text-[11px] text-argon-muted">
                                                        <span className="font-bold text-ink">
                                                            {formatNumber(
                                                                category.stock,
                                                            )}
                                                        </span>{' '}
                                                        units on hand
                                                    </p>
                                                </div>
                                            </div>
                                            <Link
                                                href={route('products.index')}
                                                aria-label={`View ${category.name}`}
                                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink transition group-hover:translate-x-1 group-hover:text-argon-primary"
                                            >
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>

                {/* Recent Stock Movements Table */}
                <section
                    className={
                        'panel overflow-hidden ' +
                        (isMorphing ? 'morph-card' : '')
                    }
                    style={morphCardStyle(520)}
                >
                    <div className="flex items-center justify-between gap-3 px-5 py-4">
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
                        <p className="border-t border-line px-5 py-8 text-center text-xs text-argon-muted">
                            No stock movements have been recorded yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[780px] text-sm">
                                <thead>
                                    <tr className="border-y border-line bg-canvas/80">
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
                                            Stock After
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
                                <tbody className="divide-y divide-line">
                                    {recentLogs.map((log) => (
                                        <tr
                                            key={log.id}
                                            className="transition-colors hover:bg-canvas/70"
                                        >
                                            <td className="td">
                                                <div className="text-[13px] font-bold text-ink">
                                                    {log.product?.name}
                                                </div>
                                                <div className="mt-0.5 font-mono text-[11px] text-argon-muted">
                                                    {log.product?.sku}
                                                </div>
                                            </td>
                                            <td className="td whitespace-nowrap">
                                                <TypeBadge type={log.type} />
                                            </td>
                                            <td
                                                className={
                                                    'td whitespace-nowrap text-right font-bold tabular-nums ' +
                                                    (log.type === 'in'
                                                        ? 'text-[#1aae6f]'
                                                        : 'text-argon-error')
                                                }
                                            >
                                                {formatSignedQuantity(
                                                    log.type,
                                                    log.quantity,
                                                )}{' '}
                                                <span className="font-normal text-argon-muted">
                                                    {log.product?.unit}
                                                </span>
                                            </td>
                                            <td className="td whitespace-nowrap text-right font-semibold tabular-nums text-ink">
                                                {formatNumber(log.stock_after)}
                                            </td>
                                            <td className="td whitespace-nowrap text-argon-text">
                                                {log.user?.name}
                                            </td>
                                            <td className="td whitespace-nowrap text-right text-xs text-argon-muted">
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
