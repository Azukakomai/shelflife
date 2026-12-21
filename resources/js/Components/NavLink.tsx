import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active: boolean }) {
    return (
        <Link
            {...props}
            className={
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 ' +
                (active
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-ink') +
                ' ' +
                className
            }
        >
            {children}
        </Link>
    );
}
