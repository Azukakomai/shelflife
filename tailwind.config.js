import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Open Sans', 'Inter', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    50: '#eef2ff',
                    100: '#e0e7ff',
                    200: '#c7d2fe',
                    300: '#a5b4fc',
                    400: '#825ee4',
                    500: '#5e72e4',
                    600: '#5e72e4',
                    700: '#485fe0',
                    800: '#324cdd',
                    900: '#172b4d',
                },
                argon: {
                    primary: '#5e72e4',
                    info: '#11cdef',
                    'info-dark': '#1171ef',
                    success: '#2dce89',
                    'success-dark': '#2dcecc',
                    warning: '#fb6340',
                    'warning-dark': '#fbb140',
                    error: '#f5365c',
                    'error-dark': '#f56036',
                    dark: '#344767',
                    navy: '#172b4d',
                    text: '#67748e',
                    muted: '#8392ab',
                },
                canvas: '#f8f9fa',
                ink: '#344767',
                line: '#e9ecef',
            },
            boxShadow: {
                card: '0 0 16px 0 rgba(103, 116, 142, 0.075), 0 4px 6px -1px rgba(20, 20, 20, 0.05)',
                soft: '0 20px 27px 0 rgba(0, 0, 0, 0.05)',
                dropdown: '0 8px 26px -4px rgba(20, 20, 20, 0.15), 0 8px 9px -5px rgba(20, 20, 20, 0.06)',
                argon: '0 4px 6px rgba(50, 50, 93, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)',
            },
        },
    },

    plugins: [forms],
};
