/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7fe',
          300: '#a4b8fc',
          400: '#818cf8',
          500: '#667eea',
          600: '#5568d3',
          700: '#4c5ab8',
          800: '#414a96',
          900: '#3a4079',
        },
      },
    },
  },
  plugins: [],
}







