/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        eco: {
          50: '#f2fbf5',
          100: '#e1f6e8',
          200: '#c3ecd2',
          300: '#94dcaf',
          400: '#5ec484',
          500: '#36a862',
          600: '#26884c',
          700: '#216c3f',
          800: '#1f5635',
          900: '#1b472d',
        }
      }
    },
  },
  plugins: [],
};
