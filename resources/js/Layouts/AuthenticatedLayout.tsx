import Dropdown from '@/Components/Dropdown';
import FlashToasts from '@/Components/FlashToasts';
import NavLink from '@/Components/NavLink';
import { Link, router, usePage } from '@inertiajs/react';
import {
    FormEvent,
    PropsWithChildren,
    ReactNode,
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

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, lowStockCount } = usePage().props;
    const user = auth.user;

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [search, setSearch] = useState('');

    const navigation = [
        {
            name: 'Dashboard',
            href: route('dashboard'),
            active: route().current('dashboard'),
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
                        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                    />
                </svg>
            ),
        },
        {
            name: 'Products',
            href: route('products.index'),
            active: route().current('products.*'),
            badge: lowStockCount,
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
            name: 'Stock History',
            href: route('stock-logs.index'),
            active: route().current('stock-logs.*'),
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

    const iconTileClass = (active: boolean) =>
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ' +
        (active
            ? 'bg-white text-brand-600 shadow-sm ring-1 ring-brand-100'
            : 'bg-transparent text-gray-400 group-hover:text-gray-600');

    return (
        <div className="min-h-screen bg-canvas">
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
                    onClick={closeSidebar}
                    aria-hidden="true"
                />
            )}

            <aside
                className={
                    'fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-line bg-white transition-transform duration-200 ease-in-out lg:translate-x-0 ' +
                    (sidebarOpen ? 'translate-x-0' : '-translate-x-full')
                }
            >
                <div className="flex h-16 shrink-0 items-center justify-between px-4">
                    <Link
                        href={route('dashboard')}
                        className="flex items-center gap-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                        onClick={closeSidebar}
                    >
                        <span
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 text-white shadow-soft ring-1 ring-white/20"
                            aria-hidden="true"
                        >
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.9}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                                />
                            </svg>
                        </span>
                        <span className="leading-tight">
                            <span className="block text-[15px] font-bold tracking-tight text-ink">
                                Shelflife
                            </span>
                            <span className="block text-[11px] text-gray-500">
                                Inventory
                            </span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={closeSidebar}
                        className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand-500 lg:hidden"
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

                <nav className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
                    <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                        Menu
                    </p>
                    <div className="space-y-1">
                        {navigation.map((item) => (
                            <NavLink
                                key={item.name}
                                href={item.href}
                                active={item.active}
                                onClick={closeSidebar}
                            >
                                <span className={iconTileClass(item.active)}>
                                    {item.icon}
                                </span>
                                <span>{item.name}</span>
                                {'badge' in item &&
                                    typeof item.badge === 'number' &&
                                    item.badge > 0 && (
                                        <span className="ms-auto inline-flex min-w-[1.5rem] items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white shadow-sm">
                                            {item.badge}
                                        </span>
                                    )}
                            </NavLink>
                        ))}
                    </div>

                    <p className="mb-2 mt-6 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                        Account
                    </p>
                    <NavLink
                        href={route('profile.edit')}
                        active={route().current('profile.*')}
                        onClick={closeSidebar}
                    >
                        <span
                            className={iconTileClass(
                                Boolean(route().current('profile.*')),
                            )}
                        >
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
                                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                                />
                            </svg>
                        </span>
                        <span>Profile</span>
                    </NavLink>

                    <div className="mt-auto pt-5">
                        <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-900 p-4 text-white shadow-soft">
                            <span
                                className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-white/15 blur-2xl"
                                aria-hidden="true"
                            />
                            <span
                                className="pointer-events-none absolute -bottom-14 -left-8 h-28 w-28 rounded-full bg-fuchsia-400/20 blur-2xl"
                                aria-hidden="true"
                            />
                            <div className="relative">
                                <span
                                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 ring-1 ring-inset ring-white/20"
                                    aria-hidden="true"
                                >
                                    <svg
                                        className="h-4 w-4"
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
                                <p className="mt-3 text-sm font-semibold">
                                    Low-stock alerts
                                </p>
                                <p className="mt-1 text-xs leading-5 text-white/80">
                                    {lowStockCount > 0
                                        ? `${lowStockCount} ${
                                              lowStockCount === 1
                                                  ? 'product is'
                                                  : 'products are'
                                          } at or below minimum stock.`
                                        : 'Every product is above its minimum level.'}
                                </p>
                                <Link
                                    href={`${route('dashboard')}#low-stock`}
                                    onClick={closeSidebar}
                                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-700"
                                >
                                    Review stock
                                    <svg
                                        className="h-3.5 w-3.5"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    </div>
                </nav>
            </aside>

            <div className="lg:pl-60">
                <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-gray-500 transition hover:bg-gray-50 hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand-500 lg:hidden"
                        aria-label="Open navigation"
                    >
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
                                d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
                            />
                        </svg>
                    </button>

                    <form
                        onSubmit={submitSearch}
                        className="relative hidden w-full max-w-md sm:block"
                        role="search"
                    >
                        <svg
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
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
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search products..."
                            aria-label="Search products"
                            className="w-full rounded-full border border-line bg-canvas py-2 pl-9 pr-4 text-[13px] text-ink placeholder:text-gray-500 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                    </form>

                    <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
                        <Link
                            href={`${route('dashboard')}#low-stock`}
                            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-gray-500 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/60 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            aria-label={`Low-stock alerts: ${lowStockCount}`}
                        >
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
                                    d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                                />
                            </svg>
                            {lowStockCount > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold tabular-nums text-white ring-2 ring-white">
                                    {lowStockCount}
                                </span>
                            )}
                        </Link>

                        <Dropdown>
                            <Dropdown.Trigger>
                                <button
                                    type="button"
                                    className="flex items-center gap-2.5 rounded-full p-0.5 pr-1 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-500 sm:pr-2"
                                >
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                                        {initialsOf(user.name)}
                                    </span>
                                    <span className="hidden min-w-0 text-left leading-tight sm:block">
                                        <span className="block max-w-[10rem] truncate text-[13px] font-semibold text-ink">
                                            {user.name}
                                        </span>
                                        <span className="block max-w-[10rem] truncate text-[11px] text-gray-500">
                                            {user.email}
                                        </span>
                                    </span>
                                    <svg
                                        className="h-4 w-4 text-gray-400"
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
                    <div className="border-b border-line bg-white px-4 py-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                )}

                <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
                    <div className="mx-auto max-w-[1440px]">{children}</div>
                </main>
            </div>
        </div>
    );
}
