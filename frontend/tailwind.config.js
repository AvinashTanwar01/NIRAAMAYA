/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors:{
        'primary': '#0f766e',
        'primary-light': '#0d9488',
        'primary-bg': '#f0fdf9',
        'accent': "#3B82F6",
        'success': "#10B981",
        'warning': "#F59E0B",
        'danger': "#EF4444",
        'text-primary': "#1A1A2E",
        'text-secondary': "#6B7280",
        'border-color': "#E5E7EB",
        'card-bg': "#FFFFFF",
        'page-bg': "#F9FAFB",
        'custom-green': '#0F6E56'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      gridTemplateColumns:{
        'auto':'repeat(auto-fill, minmax(200px,1fr))'
      }
    },
  },
  plugins: [],
}
