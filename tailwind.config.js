/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // iOS-inspired color palette
      colors: {
        // Primary
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // iOS system colors
        ios: {
          blue: '#007AFF',
          green: '#34C759',
          red: '#FF3B30',
          orange: '#FF9500',
          yellow: '#FFCC00',
          gray: '#8E8E93',
          'gray-2': '#AEAEB2',
          'gray-3': '#C7C7CC',
          'gray-4': '#D1D1D6',
          'gray-5': '#E5E5EA',
          'gray-6': '#F2F2F7',
        },
        // Work status colors
        status: {
          pending: '#E5E5EA',
          'in-progress': '#FFCC00',
          completed: '#34C759',
          skipped: '#8E8E93',
        },
      },
      // iOS-style spacing
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      // iOS-style border radius
      borderRadius: {
        'ios': '10px',
        'ios-lg': '14px',
        'ios-xl': '20px',
        'ios-2xl': '38px',
      },
      // iOS-style shadows
      boxShadow: {
        'ios': '0 2px 10px rgba(0, 0, 0, 0.1)',
        'ios-lg': '0 4px 20px rgba(0, 0, 0, 0.15)',
        'ios-sheet': '0 -4px 20px rgba(0, 0, 0, 0.1)',
      },
      // iOS-style backdrop blur
      backdropBlur: {
        'ios': '20px',
        'ios-lg': '40px',
      },
      // iOS-style font sizes
      fontSize: {
        'ios-caption2': ['11px', { lineHeight: '13px', fontWeight: '400' }],
        'ios-caption1': ['12px', { lineHeight: '16px', fontWeight: '400' }],
        'ios-footnote': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'ios-subhead': ['15px', { lineHeight: '20px', fontWeight: '400' }],
        'ios-body': ['17px', { lineHeight: '22px', fontWeight: '400' }],
        'ios-headline': ['17px', { lineHeight: '22px', fontWeight: '600' }],
        'ios-title3': ['20px', { lineHeight: '25px', fontWeight: '400' }],
        'ios-title2': ['22px', { lineHeight: '28px', fontWeight: '400' }],
        'ios-title1': ['28px', { lineHeight: '34px', fontWeight: '400' }],
        'ios-large-title': ['34px', { lineHeight: '41px', fontWeight: '700' }],
      },
      // Animations
      animation: {
        'sheet-up': 'sheetUp 0.3s ease-out',
        'sheet-down': 'sheetDown 0.3s ease-in',
        'fade-in': 'fadeIn 0.2s ease-out',
        'spin-slow': 'spin 1.5s linear infinite',
      },
      keyframes: {
        sheetUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        sheetDown: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(100%)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      // Z-index scale
      zIndex: {
        'sheet': '100',
        'overlay': '90',
        'header': '50',
        'fab': '40',
      },
    },
  },
  plugins: [],
}
