/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0f172a',
        card: '#1e293b',
        line: '#334155',
        ink: '#e2e8f0',
        mute: '#94a3b8',
        // Centros (design system: 12axes)
        instintivo: '#e0674a',
        emocional: '#34d399',
        racional: '#38bdf8',
        sp: '#f59e0b',
        so: '#a78bfa',
        sx: '#e879f9',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      keyframes: {
        grow: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        rise: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        grow: 'grow 700ms cubic-bezier(.2,.8,.2,1) both',
        rise: 'rise 350ms ease-out both',
      },
    },
  },
  plugins: [],
};
