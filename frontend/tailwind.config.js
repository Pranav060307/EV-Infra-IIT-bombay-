/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Phase 10 Government-Grade Semantic Design Tokens
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          muted: 'var(--bg-surface-muted)',
          elevated: 'var(--bg-surface-elevated)',
        },
        line: {
          DEFAULT: 'var(--border-default)',
          strong: 'var(--border-strong)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        gov: {
          navy: '#142D4E',        // Primary Navy: Header, sidebar, structural anchors
          'navy-sec': '#1D4267',  // Secondary Navy: Hover states, rail cards
          blue: '#245A83',        // Government Blue: Primary actions, active nav, controls
          interactive: '#3278A8', // Interactive Blue: Focus rings, active buttons, links
          saffron: '#E5A13A',     // India Saffron Accent: Restrained emphasis & highlights
          green: '#13836B',       // India Green: Verified official data & compliant norm
          success: '#23845B',     // Positive status & model fit
          warning: '#D49A32',     // Moderate deficit & caution
          danger: '#C44949',      // Critical gap & validation errors
          map: 'var(--map-canvas)', // Map Canvas (#E9EEF2 light / #111E2F dark)
        },
        // Structural alias support cleanly mapped to semantic variables
        navy: {
          950: 'var(--bg-canvas)',
          900: '#142D4E',
          850: '#1D4267',
          800: '#1D4267',
          750: '#244A73',
          700: '#29527D',
        },
        slate: {
          header: '#1D4267',
        },
        warm: {
          canvas: '#F3F5F7',
          surface: '#FFFFFF',
        },
        soft: {
          grey: '#DCE3EA',
        },
        muted: {
          grey: 'var(--text-muted)',
        },
        accent: {
          teal: '#245A83',
          green: '#13836B',
          amber: '#D49A32',
          red: '#C44949',
        },
        gap: {
          sufficient: '#13836B',
          moderate: '#D49A32',
          critical: '#C44949',
          nodata: '#8996A5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(20, 45, 78, 0.05), 0 1px 3px 0 rgba(20, 45, 78, 0.03)',
        panel: '0 4px 12px -2px rgba(20, 45, 78, 0.08), 0 2px 4px -2px rgba(20, 45, 78, 0.04)',
      },
    },
  },
  plugins: [],
};
