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
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:px-6">
            <p className="text-sm text-gray-600">
                Showing <span className="font-medium">{paginator.from}</span>{' '}
                to <span className="font-medium">{paginator.to}</span> of{' '}
                <span className="font-medium">{paginator.total}</span> {noun}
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
                                    'rounded-md border px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ' +
                                    (link.active
                                        ? 'border-gray-800 bg-gray-800 text-white'
                                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50')
                                }
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ) : (
                            <span
                                key={index}
                                className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-400"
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
