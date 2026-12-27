import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0E1114',
          950: '#080A0C',
          900: '#0E1114',
          800: '#14191E',
          700: '#1D242B',
          600: '#2A333C',
          500: '#3B4752'
        },
        steel: {
          50: '#F5F6F7',
          100: '#E9ECEF',
          200: '#D3D9DE',
          300: '#B0B9C1',
          400: '#87939D',
          500: '#65717B',
          600: '#4C5760',
          700: '#3A434B'
        }
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', '"Arial Narrow"', 'sans-serif'],
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif']
      },
      boxShadow: {
        industrial: '0 24px 60px -28px rgba(8, 10, 12, 0.55)',
        card: '0 12px 30px -18px rgba(14, 17, 20, 0.35)'
      },
      letterSpacing: {
        widest2: '0.22em'
      }
    }
  },
  plugins: []
};

export default config;
