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
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    50: '#F4F1FF',
                    100: '#ECE6FF',
                    200: '#D9CEFF',
                    300: '#BEAAFF',
                    400: '#9D7FFF',
                    500: '#7C3AED',
                    600: '#6338F6',
                    700: '#5327D9',
                    800: '#4320B0',
                    900: '#36198C',
                },
                canvas: '#F6F7FB',
                ink: '#14151A',
                line: '#ECECF4',
            },
            boxShadow: {
                card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.03)',
                soft: '0 8px 30px rgba(76, 58, 180, 0.10)',
                dropdown: '0 12px 32px rgba(23, 23, 28, 0.12)',
            },
        },
    },

    plugins: [forms],
};
