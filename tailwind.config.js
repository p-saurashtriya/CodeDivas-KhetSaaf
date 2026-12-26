/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#12351F',
        'on-primary': '#FFFFFF',
        lime: '#D3E9A0',
        'on-lime': '#12351F',
        surface: '#F6F4EC',
        'surface-card': '#FFFFFF',
        'surface-low': '#F0EEE6',
        'surface-container': '#EAE8E0',
        'surface-high': '#E4E3DB',
        'on-surface': '#1B1C17',
        'on-surface-variant': '#424842',
        outline: '#727972',
        'outline-variant': '#C2C8C0',
        warning: '#9A3412',
        'warning-container': '#FEF3C7',
        'on-warning-container': '#78350F',
        error: '#BA1A1A',
        'error-container': '#FFDAD6',
        'on-error-container': '#93000A',
      },
      fontFamily: {
        headline: ['"Alegreya"', 'Georgia', 'serif'],
        body: ['"PT Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        control: '12px',
      },
      keyframes: {
        'hero-zoom': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.06)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'status-fade': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'hero-zoom': 'hero-zoom 18s ease-out forwards',
        'fade-up': 'fade-up 520ms cubic-bezier(0.2, 0, 0, 1) both',
        'fade-up-delay': 'fade-up 520ms 120ms cubic-bezier(0.2, 0, 0, 1) both',
        'status-fade': 'status-fade 240ms ease-out both',
      },
    },
  },
  plugins: [],
};
