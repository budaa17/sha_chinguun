/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefcf7',
          100: '#d5f6e8',
          200: '#afecd3',
          300: '#7adcb8',
          400: '#40c797',
          500: '#21ab7d',
          600: '#168863',
          700: '#146d53',
          800: '#145743',
          900: '#144839',
        },
      },
      boxShadow: {
        velvet: '0 24px 80px rgba(14, 21, 33, 0.12)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 420ms ease-out both',
      },
    },
  },
  plugins: [],
}
