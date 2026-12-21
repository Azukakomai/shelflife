export default function ProductThumbnail({
    name,
    src,
    className = 'h-10 w-10',
}: {
    name: string;
    src: string | null;
    className?: string;
}) {
    return (
        <span
            className={
                'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50 ring-1 ring-inset ring-brand-100 ' +
                className
            }
        >
            {src ? (
                <img
                    src={src}
                    alt={name}
                    className="h-full w-full object-cover"
                />
            ) : (
                <svg
                    className="h-1/2 w-1/2 text-brand-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                    />
                </svg>
            )}
        </span>
    );
}
