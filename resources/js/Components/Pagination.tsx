import { Paginator } from '@/types';
import { Link } from '@inertiajs/react';

export default function Pagination<T>({
    paginator,
    noun = 'results',
}: {
    paginator: Paginator<T>;
    noun?: string;
}) {
    if (paginator.total === 0) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-4 sm:flex-row sm:px-6">
            <p className="text-sm text-gray-500">
                Showing <span className="font-semibold text-ink">{paginator.from}</span>{' '}
                to <span className="font-semibold text-ink">{paginator.to}</span> of{' '}
                <span className="font-semibold text-ink">{paginator.total}</span> {noun}
            </p>

            {paginator.last_page > 1 && (
                <nav
                    className="flex flex-wrap items-center justify-center gap-1"
                    aria-label="Pagination"
                >
                    {paginator.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                preserveState
                                className={
                                    'inline-flex min-w-[2rem] items-center justify-center rounded-lg border px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 ' +
                                    (link.active
                                        ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                                        : 'border-line bg-white text-gray-600 hover:bg-brand-50 hover:text-brand-700')
                                }
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ) : (
                            <span
                                key={index}
                                className="inline-flex min-w-[2rem] items-center justify-center rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-gray-300"
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ),
                    )}
                </nav>
            )}
        </div>
    );
}
