/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#C9A96E',
        'primary-dark': '#A8884D',
        'primary-light': '#D4BC8A',
        accent: '#C9A96E',
        success: '#3CB371',
        danger: '#D94F4F',
        warning: '#D4A24E',
        'dark-bg': '#0B0B0B',
        'dark-card': '#141414',
        'dark-surface': '#1A1A1A',
        'dark-border': '#1F1F1F',
        'dark-elevated': '#1E1E1E',
        'text-primary': '#EAEAEA',
        'text-secondary': '#8A8A8A',
        'text-muted': '#555555',
      },
      fontFamily: {
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        'premium': '0.04em',
        'wide-premium': '0.08em',
      },
      borderRadius: {
        'card': '20px',
        'btn': '16px',
      },
      boxShadow: {
        'card': '0 2px 20px rgba(0,0,0,0.4)',
        'card-lg': '0 8px 40px rgba(0,0,0,0.5)',
        'glow': '0 0 40px rgba(201,169,110,0.15)',
        'glow-soft': '0 0 20px rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
}
