import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  // Element colours are picked at runtime (bg-${element}), so list them explicitly.
  safelist: ['bg-fire', 'bg-earth', 'bg-air', 'bg-water'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        elev: v('elev'),
        surface: v('surface'),
        surface2: v('surface-2'),
        line: v('line'),
        ink: v('ink'),
        muted: v('muted'),
        faint: v('faint'),
        accent: v('accent'),
        'accent-ink': v('accent-ink'),
        lavender: v('lavender'),
        rose: v('rose'),
        sage: v('sage'),
        coral: v('coral'),
        sky: v('sky'),
        fire: v('fire'),
        earth: v('earth'),
        air: v('air'),
        water: v('water'),
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl2: '1.25rem' },
      boxShadow: {
        card: '0 1px 0 rgb(var(--ink) / 0.04) inset, 0 12px 32px -18px rgb(0 0 0 / 0.45)',
        glow: '0 0 0 1px rgb(var(--accent) / 0.35), 0 10px 30px -10px rgb(var(--accent) / 0.45)',
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        twinkle: { '0%,100%': { opacity: '0.25' }, '50%': { opacity: '0.9' } },
      },
      animation: {
        'fade-up': 'fade-up .35s ease-out both',
        'spin-slow': 'spin-slow 120s linear infinite',
        twinkle: 'twinkle 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
