import { InertiaLinkProps, Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
            <div className="w-full max-w-sm">
                <Link
                    href="/"
                    className="mx-auto mb-5 flex w-fit items-center gap-2.5"
                >
                    <span
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft"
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
                        <span className="block text-base font-semibold tracking-tight text-ink">
                            Shelflife
                        </span>
                        <span className="block text-[11px] text-gray-400">
                            Inventory
                        </span>
                    </span>
                </Link>

                <div className="panel p-5 sm:p-6">{children}</div>

                <p className="mt-5 text-center text-[11px] text-gray-400">
                    Shelflife Inventory · Simple stock control
                </p>
            </div>
        </div>
    );
}
