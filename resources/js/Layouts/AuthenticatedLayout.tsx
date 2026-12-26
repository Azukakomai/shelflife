import Dropdown from '@/Components/Dropdown';
import FlashToasts from '@/Components/FlashToasts';
import NavLink from '@/Components/NavLink';
import { consumeAuthMorph, MorphRect } from '@/lib/authMorph';
import { Link, router, usePage } from '@inertiajs/react';
import {
    FormEvent,
    PropsWithChildren,
    ReactNode,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';

function initialsOf(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function getPageLabel(): string {
    if (route().current('dashboard')) {
        return 'Dashboard';
    }
    if (route().current('products.*')) {
        return 'Products';
    }
    if (route().current('stock-logs.*')) {
        return 'Stock History';
    }
    if (route().current('profile.*')) {
        return 'Profile';
    }

    return 'Overview';
}

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, lowStockCount } = usePage().props;
    const user = auth.user;

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [miniSidenav, setMiniSidenav] = useState(false);
    const [search, setSearch] = useState('');

    const [morphOrigin] = useState<MorphRect | null>(() => consumeAuthMorph());
    const [morphVisible, setMorphVisible] = useState(morphOrigin !== null);
    const morphGhostRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (!morphOrigin || !morphGhostRef.current) {
            return;
        }

        const el = morphGhostRef.current;
        const isDesktop = window.innerWidth >= 1280;
        const targetLeft = isDesktop ? 288 : 16;
        const targetTop = 96;
        const targetWidth = Math.max(
            300,
            Math.min(1360, window.innerWidth - targetLeft - (isDesktop ? 32 : 16)),
        );
        const targetHeight = Math.max(320, Math.min(520, window.innerHeight - 140));

        const animation = el.animate(
            [
                {
                    left: `${morphOrigin.left}px`,
                    top: `${morphOrigin.top}px`,
                    width: `${morphOrigin.width}px`,
                    height: `${morphOrigin.height}px`,
                    borderRadius: '20px',
                    opacity: 0.96,
                },
                {
                    left: `${targetLeft}px`,
                    top: `${targetTop}px`,
                    width: `${targetWidth}px`,
                    height: `${targetHeight}px`,
                    borderRadius: '16px',
                    opacity: 0,
                },
            ],
            {
                duration: 700,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'forwards',
            },
        );

        animation.onfinish = () => setMorphVisible(false);

        return () => animation.cancel();
    }, [morphOrigin]);

    useEffect(() => {
        if (!morphVisible) {
            return;
        }

        const fallback = window.setTimeout(() => setMorphVisible(false), 850);
        return () => window.clearTimeout(fallback);
    }, [morphVisible]);

    const isMorphing = morphOrigin !== null;
    const pageLabel = getPageLabel();

    const navigation = [
        {
            name: 'Dashboard',
            href: route('dashboard'),
            active: Boolean(route().current('dashboard')),
            iconColor: 'text-argon-primary',
            icon: (
                <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                    />
                </svg>
            ),
        },
        {
            name: 'Products',
            href: route('products.index'),
            active: Boolean(route().current('products.*')),
            badge: lowStockCount,
            iconColor: 'text-argon-warning',
            icon: (
                <svg
                    className="h-4 w-4"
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
            name: 'Stock History',
            href: route('stock-logs.index'),
            active: Boolean(route().current('stock-logs.*')),
            iconColor: 'text-argon-success',
            icon: (
                <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
            ),
        },
    ];

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const term = search.trim();
        setSidebarOpen(false);
        router.get(
            route('products.index'),
            term === '' ? {} : { search: term },
            { preserveState: false },
        );
    };

    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="relative min-h-screen bg-canvas">
            {/* Argon Top 300px Cyan-Blue Hero Backdrop */}
            <div
                aria-hidden="true"
                className={
                    'pointer-events-none absolute inset-x-0 top-0 h-[300px] bg-gradient-to-r from-[#1171ef] to-[#11cdef] ' +
                    (isMorphing ? 'morph-banner z-0' : 'z-0')
                }
            />

            {/* Morphing Card Ghost from Login Container */}
            {morphVisible && morphOrigin && (
                <div
                    ref={morphGhostRef}
                    aria-hidden="true"
                    className="pointer-events-none fixed z-50 bg-white shadow-2xl"
                    style={{
                        left: morphOrigin.left,
                        top: morphOrigin.top,
                        width: morphOrigin.width,
                        height: morphOrigin.height,
                    }}
                />
            )}

            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-argon-navy/45 backdrop-blur-sm xl:hidden"
                    onClick={closeSidebar}
                    aria-hidden="true"
                />
            )}

            {/* Argon Floating White Sidenav */}
            <aside
                className={
                    'fixed inset-y-4 left-4 z-50 flex flex-col rounded-2xl bg-white shadow-soft transition-all duration-200 ease-in-out xl:translate-x-0 ' +
                    (miniSidenav ? 'w-64 xl:w-[84px]' : 'w-64') +
                    ' ' +
                    (sidebarOpen
                        ? 'translate-x-0'
                        : '-translate-x-[calc(100%+2rem)]') +
                    ' ' +
                    (isMorphing ? 'morph-sidenav' : '')
                }
            >
                <div className="flex h-16 shrink-0 items-center justify-between px-5">
                    <Link
                        href={route('dashboard')}
                        className="flex items-center gap-3 overflow-hidden rounded-xl focus:outline-none focus:ring-2 focus:ring-argon-info"
                        onClick={closeSidebar}
                    >
                        <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1171ef] to-[#11cdef] text-white shadow-argon"
                            aria-hidden="true"
                        >
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                                />
                            </svg>
                        </span>
                        <span
                            className={
                                'leading-tight transition-opacity duration-200 ' +
                                (miniSidenav ? 'xl:hidden' : '')
                            }
                        >
                            <span className="block text-sm font-bold tracking-tight text-ink">
                                Shelflife
                            </span>
                            <span className="block text-[11px] font-medium text-argon-muted">
                                Inventory UI
                            </span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={closeSidebar}
                        className="rounded-lg p-1.5 text-argon-muted transition hover:bg-canvas hover:text-ink focus:outline-none focus:ring-2 focus:ring-argon-info xl:hidden"
                        aria-label="Close navigation"
                    >
                        <svg
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                        </svg>
                    </button>
                </div>

                <div className="mx-4 h-px bg-gradient-to-r from-transparent via-gray-300/70 to-transparent" />

                <nav className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
                    <div className="space-y-1">
                        {navigation.map((item) => (
                            <NavLink
                                key={item.name}
                                href={item.href}
                                active={item.active}
                                onClick={closeSidebar}
                                title={miniSidenav ? item.name : undefined}
                            >
                                <span
                                    className={
                                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ' +
                                        (item.active
                                            ? 'bg-white text-argon-primary shadow-sm'
                                            : item.iconColor)
                                    }
                                >
                                    {item.icon}
                                </span>
                                <span
                                    className={
                                        'truncate ' +
                                        (miniSidenav ? 'xl:hidden' : '')
                                    }
                                >
                                    {item.name}
                                </span>
                                {'badge' in item &&
                                    typeof item.badge === 'number' &&
                                    item.badge > 0 && (
                                        <span
                                            className={
                                                'ms-auto inline-flex min-w-[1.4rem] items-center justify-center rounded-full bg-argon-error px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white ' +
                                                (miniSidenav ? 'xl:hidden' : '')
                                            }
                                        >
                                            {item.badge}
                                        </span>
                                    )}
                            </NavLink>
                        ))}
                    </div>

                    <p
                        className={
                            'mb-2 mt-6 px-3 text-[11px] font-bold uppercase tracking-wider text-argon-muted ' +
                            (miniSidenav ? 'xl:hidden' : '')
                        }
                    >
                        Account Pages
                    </p>
                    <NavLink
                        href={route('profile.edit')}
                        active={Boolean(route().current('profile.*'))}
                        onClick={closeSidebar}
                        title={miniSidenav ? 'Profile' : undefined}
                    >
                        <span
                            className={
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ' +
                                (route().current('profile.*')
                                    ? 'bg-white text-argon-primary shadow-sm'
                                    : 'text-ink')
                            }
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                                />
                            </svg>
                        </span>
                        <span className={miniSidenav ? 'xl:hidden' : ''}>
                            Profile
                        </span>
                    </NavLink>

                    {/* Argon Sidenav Footer Card */}
                    <div
                        className={
                            'mt-auto pt-4 ' + (miniSidenav ? 'xl:hidden' : '')
                        }
                    >
                        <div className="rounded-xl border border-line bg-canvas p-4 text-center">
                            <span
                                className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#5e72e4] to-[#825ee4] text-white shadow-argon"
                                aria-hidden="true"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M10 2a6 6 0 00-6 6c0 1.887-.454 3.665-1.257 5.226a.75.75 0 00.643 1.118h13.228a.75.75 0 00.643-1.118A11.943 11.943 0 0111 8a6 6 0 00-1-6zm1.5 15.5a1.5 1.5 0 01-3 0h3z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </span>
                            <p className="mt-3 text-xs font-bold text-ink">
                                Low-stock alerts
                            </p>
                            <p className="mt-1 text-[11px] leading-4 text-argon-text">
                                {lowStockCount > 0
                                    ? `${lowStockCount} ${
                                          lowStockCount === 1
                                              ? 'product needs'
                                              : 'products need'
                                      } restock.`
                                    : 'All products are healthy.'}
                            </p>
                            <Link
                                href={`${route('dashboard')}#low-stock`}
                                onClick={closeSidebar}
                                className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#1171ef] to-[#11cdef] px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white shadow-argon transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-argon-info"
                            >
                                Review Stock
                            </Link>
                        </div>
                    </div>
                </nav>
            </aside>

            {/* Main Content Shell */}
            <div
                className={
                    'relative z-10 transition-[padding] duration-200 ' +
                    (miniSidenav ? 'xl:pl-[112px]' : 'xl:pl-[284px]')
                }
            >
                {/* Transparent Argon Navbar sitting on top of the Blue Hero Banner */}
                <header
                    className={
                        'flex h-20 items-center gap-3 px-4 sm:px-6 lg:px-8 ' +
                        (isMorphing ? 'morph-navbar' : '')
                    }
                >
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25 focus:outline-none focus:ring-2 focus:ring-white xl:hidden"
                        aria-label="Open navigation"
                    >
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
                                d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
                            />
                        </svg>
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="leading-tight">
                            <div className="flex items-center gap-1.5 text-xs text-white/80">
                                <Link
                                    href={route('dashboard')}
                                    className="hover:text-white"
                                    aria-label="Home"
                                >
                                    <svg
                                        className="h-3.5 w-3.5"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M9.293 2.293a1 1 0 011.414 0l7 7A1 1 0 0117 11h-1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-3a1 1 0 00-1-1H9a1 1 0 00-1 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-6H3a1 1 0 01-.707-1.707l7-7z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </Link>
                                <span>/</span>
                                <span className="font-medium text-white">
                                    {pageLabel}
                                </span>
                            </div>
                            <div className="mt-0.5 text-sm font-bold text-white">
                                {pageLabel}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMiniSidenav((prev) => !prev)}
                            className="hidden h-8 w-8 items-center justify-center rounded-lg text-white/90 transition hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-white xl:inline-flex"
                            aria-label="Toggle compact sidebar"
                            title="Toggle compact sidebar"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M3.75 6.75h16.5M3.75 12h12m-12 5.25h16.5"
                                />
                            </svg>
                        </button>
                    </div>

                    <div className="ms-auto flex items-center gap-2.5 sm:gap-3">
                        <form
                            onSubmit={submitSearch}
                            className="relative hidden w-56 sm:block lg:w-64"
                            role="search"
                        >
                            <svg
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-argon-muted"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Type here..."
                                aria-label="Search products"
                                className="w-full rounded-lg border-0 bg-white py-2 pl-9 pr-3 text-xs font-medium text-ink shadow-sm placeholder:text-argon-muted focus:outline-none focus:ring-2 focus:ring-white/80"
                            />
                        </form>

                        <Link
                            href={`${route('dashboard')}#low-stock`}
                            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-white transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white"
                            aria-label={`Low-stock alerts: ${lowStockCount}`}
                            title="Low-stock alerts"
                        >
                            <svg
                                className="h-[18px] w-[18px]"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                                />
                            </svg>
                            {lowStockCount > 0 && (
                                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-argon-error px-1 text-[10px] font-bold tabular-nums text-white ring-2 ring-[#11cdef]">
                                    {lowStockCount}
                                </span>
                            )}
                        </Link>

                        <Dropdown>
                            <Dropdown.Trigger>
                                <button
                                    type="button"
                                    className="flex items-center gap-2 rounded-lg px-2 py-1 text-white transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white"
                                >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-argon-primary shadow-sm">
                                        {initialsOf(user.name)}
                                    </span>
                                    <span className="hidden max-w-[9rem] truncate text-xs font-bold sm:block">
                                        {user.name}
                                    </span>
                                    <svg
                                        className="h-3.5 w-3.5 text-white/80"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>
                            </Dropdown.Trigger>

                            <Dropdown.Content>
                                <div className="border-b border-line px-4 py-2">
                                    <p className="truncate text-xs font-bold text-ink">
                                        {user.name}
                                    </p>
                                    <p className="truncate text-[11px] text-argon-muted">
                                        {user.email}
                                    </p>
                                </div>
                                <Dropdown.Link href={route('profile.edit')}>
                                    Profile
                                </Dropdown.Link>
                                <Dropdown.Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                >
                                    Log Out
                                </Dropdown.Link>
                            </Dropdown.Content>
                        </Dropdown>
                    </div>
                </header>

                <FlashToasts />

                {header && (
                    <div className="px-4 pb-2 sm:px-6 lg:px-8">{header}</div>
                )}

                <main className="px-4 pb-10 pt-2 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-[1440px]">{children}</div>
                </main>
            </div>
        </div>
    );
}
