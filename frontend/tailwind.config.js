/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4A90E2',
          dark: '#2E5C8A',
          light: '#7AB8F5',
        },
        secondary: {
          green: '#7CB342',
          purple: '#9575CD',
        },
        background: {
          DEFAULT: '#FFFFFF',
          cream: '#FFF8E1',
        }
      },
      fontSize: {
        'base': '18px',
        'large': '24px',
        'xlarge': '32px',
      },
      fontFamily: {
        vazir: ['Vazirmatn', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

