/** Colour names map to the CSS variables in src/theme.css. */
const status = (name) => ({
  DEFAULT: `var(--status-${name}-text)`,
  bg: `var(--status-${name}-bg)`,
  border: `var(--status-${name}-border)`,
})

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '.dark, [data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // bg-*
        canvas: 'var(--bg-canvas)',
        sidebar: 'var(--bg-sidebar)',
        surface: { DEFAULT: 'var(--bg-surface)', subtle: 'var(--bg-surface-subtle)' },
        overlay: 'var(--overlay)',
        // border-default, border-strong
        default: 'var(--border-default)',
        strong: 'var(--border-strong)',
        // text-primary, text-secondary, text-muted, text-inverse
        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
        inverse: 'var(--text-inverse)',
        accent: { DEFAULT: 'var(--accent-primary)', hover: 'var(--accent-primary-hover)' },
        link: 'var(--accent-link)',
        danger: { ...status('danger'), solid: 'var(--status-danger-solid)' },
        warning: status('warning'),
        success: status('success'),
        neutral: status('neutral'),
      },
      borderColor: { DEFAULT: 'var(--border-default)' },
      borderRadius: { md: '6px', lg: '8px', xl: '10px' },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
