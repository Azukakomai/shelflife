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
                    100: '#EAE4FF',
                    200: '#D8CCFF',
                    300: '#B9A3FF',
                    400: '#9A7BFF',
                    500: '#7C5CFC',
                    600: '#6C4CF1',
                    700: '#5A3BDB',
                    800: '#4A30B8',
                    900: '#3C2894',
                },
                canvas: '#F6F6FA',
                ink: '#17171C',
                line: '#ECEBF3',
            },
            boxShadow: {
                card: '0 1px 2px rgba(16, 24, 40, 0.04)',
                soft: '0 8px 30px rgba(76, 58, 180, 0.10)',
                dropdown: '0 12px 32px rgba(23, 23, 28, 0.12)',
            },
        },
    },

    plugins: [forms],
};
