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
        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-5 py-4 sm:flex-row">
            <p className="text-xs text-argon-muted">
                Showing{' '}
                <span className="font-bold text-ink">{paginator.from}</span> to{' '}
                <span className="font-bold text-ink">{paginator.to}</span> of{' '}
                <span className="font-bold text-ink">{paginator.total}</span>{' '}
                {noun}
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
                                    'inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg border px-3 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-argon-info focus:ring-offset-1 ' +
                                    (link.active
                                        ? 'border-argon-primary bg-argon-primary text-white shadow-sm'
                                        : 'border-line bg-white text-argon-text hover:bg-canvas hover:text-ink')
                                }
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ) : (
                            <span
                                key={index}
                                className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg border border-line bg-white px-3 text-xs text-gray-300"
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
