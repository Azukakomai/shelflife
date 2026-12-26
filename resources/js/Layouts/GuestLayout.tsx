import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#1171ef] via-[#11cdef] to-[#5e72e4] px-4 py-10">
            <div className="w-full max-w-sm">
                <Link
                    href="/"
                    className="mx-auto mb-5 flex w-fit items-center gap-2.5"
                >
                    <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-argon-primary shadow-argon"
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
                    <span className="leading-tight">
                        <span className="block text-base font-bold tracking-tight text-white">
                            Shelflife
                        </span>
                        <span className="block text-[11px] font-medium text-white/80">
                            Inventory
                        </span>
                    </span>
                </Link>

                <div className="panel p-5 sm:p-6">{children}</div>

                <p className="mt-5 text-center text-[11px] text-white/80">
                    Shelflife Inventory · Simple stock control
                </p>
            </div>
        </div>
    );
}
