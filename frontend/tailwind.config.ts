import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Onest"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        ground: '#F6F7F4',
        surface: '#FFFFFF',
        tint: '#EBF0EC',
        deep: '#16231E',
        ink: '#141D19',
        muted: '#4C5B54',
        accent: {
          DEFAULT: '#1D5B45',
          hover: '#164736',
          soft: '#DCE9E3',
        },
        warn: {
          DEFAULT: '#9E5222',
          soft: '#F5E9E0',
        },
        line: {
          DEFAULT: '#D4DDD7',
          deep: '#2B3D35',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
