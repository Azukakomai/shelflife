import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center gap-1.5 rounded-lg border border-transparent bg-argon-primary px-4 py-2 text-xs font-bold text-white shadow-argon transition duration-150 ease-in-out hover:-translate-y-0.5 hover:bg-[#4b5fd6] focus:outline-none focus:ring-2 focus:ring-argon-primary focus:ring-offset-2 active:bg-[#3f53cb] ${
                    disabled ? 'opacity-50' : ''
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
