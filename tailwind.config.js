/** @type {import('tailwindcss').Config} */
export default {
  content: ['./pb_hooks/pages/**/*.{ejs,md}'],
  plugins: [require('@tailwindcss/typography'), require('daisyui')],
}
