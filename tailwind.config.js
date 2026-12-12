/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        college: {
          50: '#f0f5ff',
          100: '#e0ecff',
          200: '#c7dcfe',
          500: '#3262ec',
          600: '#1e48db',
          700: '#1736b4',
          800: '#152d8e',
          900: '#0f1f63',
          950: '#070f36',
        },
        gold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Cinzel', 'Outfit', 'Georgia', 'serif'],
      },
      boxShadow: {
        'kiosk': '0 20px 40px -15px rgba(15, 31, 99, 0.25)',
        'kiosk-glow': '0 0 35px -5px rgba(50, 98, 236, 0.4)',
        'touch': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
