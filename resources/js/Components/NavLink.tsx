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
            aria-current={active ? 'page' : undefined}
            className={
                'group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 ' +
                (active
                    ? 'bg-brand-50 font-semibold text-brand-700'
                    : 'font-medium text-gray-500 hover:bg-gray-50 hover:text-ink') +
                ' ' +
                className
            }
        >
            {children}
        </Link>
    );
}
