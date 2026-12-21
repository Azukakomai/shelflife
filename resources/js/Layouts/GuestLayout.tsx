import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
            <div className="w-full max-w-md">
                <Link
                    href="/"
                    className="mx-auto mb-6 flex w-fit items-center gap-3"
                >
                    <span
                        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft"
                        aria-hidden="true"
                    >
                        <svg
                            className="h-6 w-6"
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
                        <span className="block text-xl font-bold tracking-tight text-ink">
                            Shelflife
                        </span>
                        <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-gray-400">
                            Inventory
                        </span>
                    </span>
                </Link>

                <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
                    {children}
                </div>

                <p className="mt-6 text-center text-xs text-gray-400">
                    Shelflife Inventory · Simple stock control
                </p>
            </div>
        </div>
    );
}
