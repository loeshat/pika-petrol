/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Raw palette
        cream: '#F7F0E2',
        sage: '#D9E1C7',
        fern: '#A8B88E',
        terracotta: '#C97E65',
        cocoa: '#6B5A48',
        // Semantic tokens
        bg: '#F7F0E2',
        surface: '#FFFFFF',
        'surface-alt': '#D9E1C7',
        'surface-sunken': '#EFE6D4',
        primary: '#C97E65',
        'primary-pressed': '#B36A52',
        'primary-soft': '#F0D5C9',
        accent: '#A8B88E',
        'accent-soft': '#E4EBD4',
        success: '#A8B88E',
        warning: '#D9A441',
        danger: '#C97E65',
        text: '#6B5A48',
        'text-muted': '#8A7A66',
        'text-inverse': '#F7F0E2',
        border: '#E0D6C2',
        'border-strong': '#6B5A48',
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        pill: '999px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '48px',
      },
      fontFamily: {
        display: ['Kalam_400Regular'],
        body: ['ComicNeue_400Regular'],
        mono: ['JetBrainsMono_400Regular'],
      },
    },
  },
  plugins: [],
};
