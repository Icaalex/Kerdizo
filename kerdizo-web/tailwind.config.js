/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1d4ed8', // Matches your logo's royal blue
          dark: '#0f172a',
          light: '#f8fafc',
        }
      }
    },
  },
  plugins: [],
}