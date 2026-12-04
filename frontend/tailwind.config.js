/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#07110E',
        'obsidian-surface': '#0D1C17',
        'mfs-magenta': '#E2136E',
        'shield-emerald': '#10B981',
        'signal-amber': '#F59E0B',
        'danger-crimson': '#EF4444',
      },
      fontFamily: {
        bangla: ['"Anek Bangla"', 'sans-serif'],
        display: ['"Space Grotesk"', '"Anek Bangla"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
