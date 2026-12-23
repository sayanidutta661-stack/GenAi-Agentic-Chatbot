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
        canvas: {
          DEFAULT: '#111827',
          deep: '#0b0f17',
          subtle: '#0f172a',
        },
        surface: {
          DEFAULT: '#1f2937',
          card: '#1f2937',
          hover: '#374151',
          border: '#374151',
          subtle: '#0f172a',
        },
        brand: {
          blue: {
            DEFAULT: '#2563eb',
            light: '#3b82f6',
            dark: '#1d4ed8',
            subtle: 'rgba(37, 99, 235, 0.1)',
          },
          orange: {
            DEFAULT: '#f97316',
            light: '#fb923c',
            dark: '#ea580c',
            subtle: 'rgba(249, 115, 22, 0.1)',
          },
          teal: {
            DEFAULT: '#2dd4bf',
            light: '#5eead4',
            dark: '#0f766e',
          },
          purple: {
            DEFAULT: '#c084fc',
            light: '#d8b4fe',
            dark: '#9333ea',
          }
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      maxWidth: {
        '8xl': '88rem',
      }
    },
  },
  plugins: [],
}
