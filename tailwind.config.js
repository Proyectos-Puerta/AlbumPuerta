// "Muestra 2026" identity: retro terminal meets DIY workshop.
const brand = {
  purple: '#9207EA',
  yellow: '#EEC324',
  magenta: '#EE0787',
  orange: '#FE7C00',
  red: '#BC0103',
  white: '#FFFFFF',
  black: '#000000',
  /** Raised panels (modals, toasts) sitting on the pure-black page. */
  surface: '#0E0E0E',
}

// Workshop materials: screw heads and duct tape.
const metal = {
  light: '#EDEDED',
  DEFAULT: '#9A9A9A',
  dark: '#3A3A3A',
}
const tape = '#CFCFC8'

// Staff validator verdicts: deliberately loud, unmistakable from across a desk.
const signal = {
  go: '#00C853',
  stop: '#E00000',
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand,
        metal,
        tape,
        signal,
      },
      fontFamily: {
        // Big, bold, readable headings and slogans.
        display: ['Poppins', 'sans-serif'],
        // Long-form reading text (kept for paragraphs that need it).
        body: ['Poppins', 'sans-serif'],
        // Terminal voice for all UI chrome, counters and metadata.
        mono: ['"Computer Says No"', '"Courier New"', 'Courier', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glow-purple': `0 0 0 1px ${brand.purple}, 0 0 14px 2px ${brand.purple}99, inset 0 0 18px ${brand.purple}55`,
        hard: `5px 5px 0 0 ${brand.black}`,
        'hard-magenta': `5px 5px 0 0 ${brand.magenta}`,
        'hard-purple': `4px 4px 0 0 ${brand.purple}`,
      },
      keyframes: {
        'cromo-pop': {
          '0%': { transform: 'scale(0.6) rotate(-8deg)', opacity: '0' },
          '60%': { transform: 'scale(1.08) rotate(2deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)' },
        },
        flash: {
          '0%, 100%': { boxShadow: '0 0 0 0 transparent' },
          '50%': { boxShadow: '0 0 0 6px var(--accent), 0 0 32px 4px var(--accent)' },
        },
        'sheet-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        holo: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '300% 50%' },
        },
        sheen: {
          '0%': { transform: 'translateX(-120%) skewX(-20deg)' },
          '60%, 100%': { transform: 'translateX(220%) skewX(-20deg)' },
        },
        glow: {
          '0%, 100%': { boxShadow: `0 0 12px 0 ${brand.magenta}99` },
          '50%': { boxShadow: `0 0 28px 6px ${brand.yellow}b3` },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        // Hazard stripes crawling along the progress bar.
        'hazard-crawl': {
          from: { backgroundPosition: '0 0' },
          to: { backgroundPosition: '28px 0' },
        },
        // Short, rare RGB-split jitter.
        glitch: {
          '0%, 92%, 100%': { transform: 'translate(0)', textShadow: 'none' },
          '93%': {
            transform: 'translate(-2px, 1px)',
            textShadow: `2px 0 ${brand.magenta}, -2px 0 ${brand.purple}`,
          },
          '95%': {
            transform: 'translate(2px, -1px)',
            textShadow: `-2px 0 ${brand.magenta}, 2px 0 ${brand.yellow}`,
          },
          '97%': { transform: 'translate(-1px, 0)', textShadow: `1px 0 ${brand.purple}` },
        },
      },
      animation: {
        'cromo-pop': 'cromo-pop 600ms cubic-bezier(0.2, 1.4, 0.4, 1) both',
        // Just-unlocked card: pop in, then flash its accent glow a few times.
        'cromo-new':
          'cromo-pop 600ms cubic-bezier(0.2, 1.4, 0.4, 1) both, flash 900ms ease-in-out 600ms 3',
        flash: 'flash 900ms ease-in-out 3',
        'sheet-up': 'sheet-up 320ms cubic-bezier(0.2, 0.9, 0.3, 1) both',
        'fade-in': 'fade-in 200ms ease-out both',
        holo: 'holo 6s linear infinite',
        sheen: 'sheen 3.2s ease-in-out infinite',
        glow: 'glow 2.4s ease-in-out infinite',
        blink: 'blink 1.1s steps(1, end) infinite',
        'hazard-crawl': 'hazard-crawl 1.2s linear infinite',
        glitch: 'glitch 4s steps(1, end) infinite',
      },
    },
  },
  plugins: [],
}
