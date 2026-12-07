/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: '#780026',
          container: '#9F1239',
          'on-container': '#FFADB6',
          tint: '#FDDADC',
        },
        teal: {
          DEFAULT: '#006A63',
          container: '#99EFE5',
          'on-container': '#006F67',
        },
        tertiary: {
          DEFAULT: '#004231',
          container: '#005C45',
          'on-container': '#88D2B5',
        },
        paper: {
          DEFAULT: '#FFF8F5',
          card: '#FFFFFF',
          low: '#FCF2EB',
          base: '#F6ECE6',
          high: '#F0E6E0',
          highest: '#EAE1DA',
          dim: '#E2D8D2',
        },
        ink: {
          DEFAULT: '#1F1B17',
          muted: '#594143',
          inverse: '#342F2B',
        },
        line: {
          DEFAULT: '#E0BEC1',
          strong: '#8C7072',
        },
        danger: {
          DEFAULT: '#BA1A1A',
          container: '#FFDAD6',
          'on-container': '#93000A',
        },
      },
      fontFamily: {
        sans: ['"Work Sans"', 'system-ui', 'sans-serif'],
        display: ['"Sora"', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: '2px',
        DEFAULT: '4px',
        md: '6px',
        lg: '8px',
        full: '9999px',
      },
    },
  },
  plugins: [],
};
