/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        title: ['"Bebas Neue"', 'sans-serif'],
        body:  ['"Poppins"', 'sans-serif'],
        sans:  ['"Poppins"', 'system-ui', 'sans-serif'],
      },
      colors: {
        felt:  '#0a2e1a',
        felt2: '#0d3b21',
        felt3: '#0f4a2a',
        gold: {
          DEFAULT: '#f5c518',
          light:   '#ffd740',
          dark:    '#c9a50e',
          muted:   '#b8960c',
        },
        crimson: '#c0392b',
        navy:    '#1a3a8f',
      },
      backgroundImage: {
        'felt-texture': "radial-gradient(ellipse at 50% 0%, #1a6b3a22 0%, transparent 70%), linear-gradient(#0a2e1a, #061a0f)",
        'gold-shine':   'linear-gradient(135deg, #f5c518 0%, #ffd740 40%, #c9a50e 60%, #f5c518 100%)',
      },
      boxShadow: {
        'gold':    '0 0 20px rgba(245,197,24,0.4), 0 0 60px rgba(245,197,24,0.15)',
        'gold-sm': '0 0 10px rgba(245,197,24,0.35)',
        'card':    '0 8px 32px rgba(0,0,0,0.6)',
        'inset-gold': 'inset 0 1px 0 rgba(245,197,24,0.3)',
      },
      animation: {
        'float-1': 'floatCard 5s ease-in-out infinite',
        'float-2': 'floatCard 6.5s ease-in-out 1.2s infinite',
        'float-3': 'floatCard 4.8s ease-in-out 2.5s infinite',
        'float-4': 'floatCard 7s ease-in-out 0.8s infinite',
        'float-5': 'floatCard 5.5s ease-in-out 3s infinite',
        'float-6': 'floatCard 6s ease-in-out 1.8s infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'fade-up':   'fadeUp 0.7s ease forwards',
        'shine':     'shine 3s ease-in-out infinite',
      },
      keyframes: {
        floatCard: {
          '0%,100%': { transform: 'translateY(0px) rotate(var(--tw-rotate))',  opacity: '0.18' },
          '50%':     { transform: 'translateY(-18px) rotate(var(--tw-rotate))', opacity: '0.28' },
        },
        pulseGold: {
          '0%,100%': { boxShadow: '0 0 15px rgba(245,197,24,0.3)' },
          '50%':     { boxShadow: '0 0 35px rgba(245,197,24,0.7)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(28px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shine: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
};
