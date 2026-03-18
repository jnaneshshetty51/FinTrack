/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#6C63FF',
        'primary-muted': '#3D3869',
        surface: '#0F0F0F',
        'surface-elevated': '#1A1A1A',
        'surface-overlay': '#252525',
        // Category colors
        'cat-food': '#FF6B6B',
        'cat-transport': '#4ECDC4',
        'cat-bills': '#45B7D1',
        'cat-shopping': '#96CEB4',
        'cat-entertainment': '#FFEAA7',
        'cat-health': '#DDA0DD',
        'cat-education': '#98D8C8',
        'cat-subscriptions': '#F7DC6F',
        'cat-other': '#AEB6BF',
      },
    },
  },
  plugins: [],
};
