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
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-argon-info ' +
                (active
                    ? 'bg-[#f6f9fc] font-bold text-ink shadow-sm'
                    : 'font-medium text-argon-text hover:bg-canvas hover:text-ink') +
                ' ' +
                className
            }
        >
            {children}
        </Link>
    );
}
