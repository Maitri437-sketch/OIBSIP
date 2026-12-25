/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: '#070605',
          900: '#0A0908',
          850: '#110F0D',
          800: '#161311',
          700: '#211C19',
          600: '#2E2722',
        },
        ember: {
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
        },
        tomato: {
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FAF5EE',
          200: '#EFE6D8',
          300: '#D8CBB8',
          400: '#B8ACA0',
          500: '#8F8275',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 20px 60px -15px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(250, 245, 238, 0.08)',
        ember: '0 12px 34px -8px rgba(249, 115, 22, 0.45)',
        neumorph: 'inset 0 1px 1px rgba(255, 248, 240, 0.08), inset 0 -1px 2px rgba(0, 0, 0, 0.5), 0 14px 32px rgba(0, 0, 0, 0.55)',
      },
      backgroundImage: {
        'ember-gradient': 'linear-gradient(135deg, #F97316 0%, #DC2626 100%)',
        'gold-gradient': 'linear-gradient(135deg, #FDBA74 0%, #F97316 50%, #EF4444 100%)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'spin-slow': 'spin 28s linear infinite',
        shimmer: 'shimmer 1.8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
