/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'void-bg': '#09090d',
        'void-surface': '#111318',
        'void-elevated': '#181b25',
        'void-purple': '#7c3aed',
        'void-blue': '#2563eb',
        'void-text': '#f5f3ff',
        'void-muted': '#a8a9c1',
        // Accent gradient stops
        'accent-start': '#ec4899',      // Hot pink
        'accent-mid': '#a855f7',        // Purple
        'accent-end': '#6366f1',        // Indigo
      },
      backgroundImage: {
        'gradient-accent': 'linear-gradient(135deg, #ec4899, #a855f7, #6366f1)',
        'gradient-accent-stop': 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)',
      },
      fontFamily: {
        sans: 'var(--font-poppins)',
        devanagari: 'var(--font-devanagari)',
      },
      boxShadow: {
        'inner-border': 'inset 0 0 0 1px rgba(255,255,255,0.08)',
        'glow-accent': '0 0 20px rgba(236, 72, 153, 0.3)',
        'glow-subtle': '0 0 12px rgba(124, 58, 237, 0.2)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
      transitionDuration: {
        250: '250ms',
      },
    },
  },
  plugins: [],
};
