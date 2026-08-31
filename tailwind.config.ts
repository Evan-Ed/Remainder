import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 余生账本主题色 - 温暖而有紧迫感
        ink: {
          50: '#f8f7f4',
          100: '#efece5',
          200: '#dcd6c8',
          300: '#c2b89e',
          400: '#a89770',
          500: '#8c7a4f',
          600: '#736340',
          700: '#5a4d34',
          800: '#3d3524',
          900: '#221e15',
        },
        ember: {
          50: '#fef5ed',
          100: '#fde6d3',
          200: '#fbc9a5',
          300: '#f8a36d',
          400: '#f57c39',
          500: '#e85d15',
          600: '#c8480e',
          700: '#a1370f',
          800: '#7e2d12',
          900: '#5e2210',
        },
        sage: {
          50: '#f4f7f4',
          100: '#e3ebe3',
          200: '#c8d6c8',
          300: '#a0b9a0',
          400: '#779977',
          500: '#577a57',
          600: '#436143',
          700: '#354d35',
          800: '#293b29',
          900: '#1d2a1d',
        },
      },
      fontFamily: {
        sans: ['var(--font-noto-sans-sc)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-noto-serif-sc)', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;