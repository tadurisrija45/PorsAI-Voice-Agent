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
          50: '#FDFCFB',
          100: '#FAF5EE',
          200: '#F8EBDD',
          300: '#EED9C3',
          400: '#E4C6A9',
        },
        terracotta: {
          DEFAULT: '#D98B73',
          light: '#E5A592',
          dark: '#B86851',
          hover: '#C87860',
        },
        sage: {
          DEFAULT: '#6F8065',
          light: '#8FA185',
          dark: '#52614B',
          muted: '#8A9982',
        },
        charcoal: {
          DEFAULT: '#292D28',
          light: '#3C423B',
          dark: '#1C1F1B',
          muted: '#525B50',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
