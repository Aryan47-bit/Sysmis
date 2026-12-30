import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      spacing: {
        '4.5': '1.125rem',
      },
      opacity: {
        '8': '0.08',
        '12': '0.12',
      },
      colors: {
        canvas: '#09090B',
        surface: '#111114',
        elevated: '#16161B',
        border: {
          subtle: '#22222A',
          DEFAULT: '#27272A',
          strong: '#3F3F46',
        },
        accent: {
          DEFAULT: '#6366F1',
          hover: '#4F46E5',
          soft: 'rgba(99, 102, 241, 0.14)',
        },
        status: {
          easy: '#10B981',
          medium: '#F59E0B',
          hard: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        'pulse-bottleneck': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.55), 0 0 18px rgba(239, 68, 68, 0.32)' },
          '50%': { boxShadow: '0 0 0 6px rgba(239, 68, 68, 0), 0 0 28px rgba(239, 68, 68, 0.55)' },
        },
        'glow-healthy': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(16, 185, 129, 0.35), 0 0 14px rgba(16, 185, 129, 0.18)' },
          '50%': { boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.5), 0 0 22px rgba(16, 185, 129, 0.3)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'pulse-bottleneck': 'pulse-bottleneck 1.8s ease-in-out infinite',
        'glow-healthy': 'glow-healthy 2.6s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.35s ease-out both',
        'slide-in-right': 'slide-in-right 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
