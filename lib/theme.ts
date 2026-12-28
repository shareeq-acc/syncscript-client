/**
 * SyncScript Design System — Theme Tokens
 * Inspired by modern SaaS (Didasko-style) with dark + minimal aesthetic
 * Easy to extend or switch themes later
 */

export const theme = {
  colors: {
    // Core palette - dark SaaS
    background: 'oklch(0.12 0.01 260)',
    foreground: 'oklch(0.98 0 0)',
    // Cards & surfaces
    card: 'oklch(0.16 0.015 260)',
    cardForeground: 'oklch(0.98 0 0)',
    // Muted elements
    muted: 'oklch(0.22 0.015 260)',
    mutedForeground: 'oklch(0.65 0.02 260)',
    // Primary - warm amber accent (reference-inspired)
    primary: 'oklch(0.75 0.15 70)',
    primaryForeground: 'oklch(0.15 0.02 70)',
    // Secondary
    secondary: 'oklch(0.25 0.02 260)',
    secondaryForeground: 'oklch(0.9 0 0)',
    // Accent
    accent: 'oklch(0.22 0.02 260)',
    accentForeground: 'oklch(0.98 0 0)',
    // Borders & inputs
    border: 'oklch(0.28 0.02 260)',
    input: 'oklch(0.2 0.015 260)',
    ring: 'oklch(0.75 0.15 70)',
    // Destructive
    destructive: 'oklch(0.65 0.22 25)',
    destructiveForeground: 'oklch(0.98 0 0)',
    // Success, warning
    success: 'oklch(0.65 0.2 145)',
    warning: 'oklch(0.75 0.18 85)',
    // Sidebar
    sidebar: 'oklch(0.1 0.015 260)',
    sidebarForeground: 'oklch(0.9 0.01 260)',
    sidebarBorder: 'oklch(0.22 0.02 260)',
  },

  fontFamily: {
    sans: 'var(--font-geist-sans), system-ui, sans-serif',
    mono: 'var(--font-geist-mono), monospace',
    heading: 'var(--font-poppins), system-ui, sans-serif',
  },

  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],
    sm: ['0.875rem', { lineHeight: '1.25rem' }],
    base: ['1rem', { lineHeight: '1.5rem' }],
    lg: ['1.125rem', { lineHeight: '1.75rem' }],
    xl: ['1.25rem', { lineHeight: '1.75rem' }],
    '2xl': ['1.5rem', { lineHeight: '2rem' }],
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
    '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
    '5xl': ['3rem', { lineHeight: '1.1' }],
  },

  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
  },

  borderRadius: {
    none: '0',
    sm: '0.375rem',   // 6px
    DEFAULT: '0.5rem', // 8px
    md: '0.625rem',   // 10px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.25rem', // 20px
    '3xl': '1.5rem',  // 24px
    full: '9999px',
  },

  boxShadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    glow: '0 0 40px -10px oklch(0.75 0.15 70 / 0.2)',
  },
} as const;

export type Theme = typeof theme;
