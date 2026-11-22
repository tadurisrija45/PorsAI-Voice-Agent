/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F8EBDD',
          50: '#FDFBF7',
          100: '#FAF5EE',
          200: '#F8EBDD',
          300: '#EED9C4',
        },
        terracotta: {
          DEFAULT: '#D98B73',
          light: '#E5A592',
          dark: '#BD6F57',
        },
        sage: {
          DEFAULT: '#6F8065',
          light: '#889B7E',
          dark: '#586750',
        },
        charcoal: {
          DEFAULT: '#292D28',
          light: '#3F443E',
          muted: '#626860',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'sound-wave': 'wave 1.2s ease-in-out infinite alternate',
      },
      keyframes: {
        wave: {
          '0%': { height: '12px' },
          '100%': { height: '48px' },
        }
      }
    },
  },
  plugins: [],
}
