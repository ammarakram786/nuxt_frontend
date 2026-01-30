import type { Config } from 'tailwindcss'
import primeui from 'tailwindcss-primeui';

export default <Config>{
    content: [
        './app/components/**/*.{vue,js,ts,jsx,tsx}',
        './app/layouts/**/*.{vue,js,ts,jsx,tsx}',
        './app/pages/**/*.{vue,js,ts,jsx,tsx}',
        './app/plugins/**/*.{js,ts}',
        './app/app.vue',
        './app/error.vue',
        './nuxt.config.ts'
    ],
    darkMode: 'selector',
    theme: {
        extend: {
            colors: {
                primary: 'var(--p-primary-color)',
                'primary-contrast': 'var(--p-primary-contrast-color)',
            }
        }
    },
    plugins: [
        primeui
    ]
}
