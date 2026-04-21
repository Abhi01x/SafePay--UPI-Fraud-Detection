/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#C5A059',
        'primary-dark': '#A68340',
        'primary-light': '#D8B87B',
        success: '#10B981',
        danger: '#EF4444',
        warning: '#F59E0B',
        // Dynamically mapped surface themes
        'dark-bg': 'var(--bg-main)',
        'dark-card': 'var(--bg-card)',
        'dark-surface': 'var(--bg-surface)',
        'dark-border': 'var(--bg-border)',
        'dark-elevated': 'var(--bg-card)',
        // Text dynamically mapped
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'card': '20px',
        'btn': '16px',
      },
      boxShadow: {
        'card': '0 4px 30px rgba(0,0,0,0.5)',
        'card-lg': '0 8px 40px rgba(0,0,0,0.7)',
        'glow': '0 0 20px rgba(197, 160, 89, 0.15)',
        'focus-ring': '0 0 0 2px rgba(197, 160, 89, 0.3)',
      },
    },
  },
  plugins: [],
}
