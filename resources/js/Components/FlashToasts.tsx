import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type Toast = {
    type: 'success' | 'error';
    message: string;
};

export default function FlashToasts() {
    const { flash } = usePage().props;
    const [toast, setToast] = useState<Toast | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success });
        } else if (flash?.error) {
            setToast({ type: 'error', message: flash.error });
        } else {
            setToast(null);
        }
    }, [flash]);

    useEffect(() => {
        if (!toast) {
            return;
        }

        const timer = window.setTimeout(() => setToast(null), 5000);

        return () => window.clearTimeout(timer);
    }, [toast]);

    if (!toast) {
        return null;
    }

    const isSuccess = toast.type === 'success';

    return (
        <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4 sm:justify-end sm:px-6"
        >
            <div
                className={
                    'pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl bg-white p-4 shadow-dropdown ring-1 ring-inset ' +
                    (isSuccess ? 'ring-emerald-200' : 'ring-rose-200')
                }
            >
                <span
                    className={
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ' +
                        (isSuccess
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-rose-50 text-rose-600')
                    }
                >
                    {isSuccess ? (
                        <svg
                            className="h-4 w-4"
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
                    ) : (
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11a1 1 0 112 0v4a1 1 0 11-2 0V7zm1 8a1 1 0 100-2 1 1 0 000 2z"
                                clipRule="evenodd"
                            />
                        </svg>
                    )}
                </span>
                <p className="flex-1 text-[13px] font-medium text-ink">
                    {toast.message}
                </p>
                <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="-m-1 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    aria-label="Dismiss notification"
                >
                    <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
