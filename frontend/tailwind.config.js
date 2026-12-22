
/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            colors: {
                forest: {
                    DEFAULT: '#1F4B3F',
                    light: '#2E6A57',
                    dark: '#153629',
                },
                clay: {
                    DEFAULT: '#C1662F',
                },
                canvas: '#F7F4EE',
                ink: '#20241F',
            },
            fontFamily: {
                sans: ['"Inter"', 'sans-serif'],
                display: ['"Inter"', 'sans-serif'],
                body: ['"Inter"', 'sans-serif'],
            },
            borderRadius: {
                xl: '0.75rem',
            },
        },
    },
    plugins: [],
};
