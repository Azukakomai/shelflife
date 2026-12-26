import { ButtonHTMLAttributes } from 'react';

export default function DangerButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center gap-1.5 rounded-lg border border-transparent bg-argon-error px-4 py-2 text-xs font-bold text-white shadow-argon transition duration-150 ease-in-out hover:-translate-y-0.5 hover:bg-[#e1274d] focus:outline-none focus:ring-2 focus:ring-argon-error focus:ring-offset-2 active:bg-[#cc1d42] ${
                    disabled ? 'opacity-50' : ''
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
