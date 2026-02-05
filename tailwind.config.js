/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        luxe: {
          gold: '#d4af37',
          pink: '#ff6b9d',
          rose: '#ff8fb8',
          dark: '#1a0b12',
          darker: '#0f0508'
        }
      }
    },
  },
  plugins: [],
}