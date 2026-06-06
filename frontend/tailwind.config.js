/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        brand: {
          cyan:   '#22D3EE',
          blue:   '#3B82F6',
          indigo: '#818CF8',
          violet: '#A78BFA',
        },
        // Tool identity colors
        tool: {
          summary:   '#06B6D4',
          lit:       '#8B5CF6',
          viva:      '#F59E0B',
          ppt:       '#EC4899',
        },
        // Surface colors
        surface: {
          base:    '#050B18',
          card:    '#0C1527',
          elevated:'#111D35',
        },
      },
      fontFamily: {
        sans:   ['Inter', 'sans-serif'],
        display:['Space Grotesk', 'sans-serif'],
      },
      animation: {
        'fade-in':        'fadeIn 0.7s ease-out both',
        'slide-up':       'slideUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both',
        'slide-in-left':  'slideInLeft 0.5s cubic-bezier(0.4, 0, 0.2, 1) both',
        'float':          'float 6s ease-in-out infinite',
        'drift':          'drift 18s ease-in-out infinite',
        'drift-slow':     'drift 28s ease-in-out infinite reverse',
        'pulse-glow':     'pulseGlow 3s ease-in-out infinite',
        'spin-slow':      'spinSlow 8s linear infinite',
        'scale-in':       'scaleIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) both',
        'step-reveal':    'stepReveal 0.4s ease-out both',
        'shimmer':        'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(28px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%':      { transform: 'translateY(-8px) rotate(0.5deg)' },
          '66%':      { transform: 'translateY(-4px) rotate(-0.5deg)' },
        },
        drift: {
          '0%':   { transform: 'translate(0, 0) scale(1)' },
          '25%':  { transform: 'translate(8px, -12px) scale(1.03)' },
          '50%':  { transform: 'translate(-5px, -8px) scale(0.98)' },
          '75%':  { transform: 'translate(-10px, 5px) scale(1.02)' },
          '100%': { transform: 'translate(0, 0) scale(1)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%':      { opacity: '0.7', transform: 'scale(1.05)' },
        },
        spinSlow: {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.9)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        stepReveal: {
          from: { opacity: '0', transform: 'translateX(-12px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
