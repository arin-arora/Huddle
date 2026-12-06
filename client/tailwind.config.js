/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        huddle: {
          forest: '#24553C',
          secondary: '#347A58',
          sage: '#82B99A',
          mint: '#C3E1CD',
          cream: '#F6F3E9',
          dark: '#26372C',
          muted: '#758379',
        },
      },
      fontFamily: {
        sans: ['"Nunito Sans"', '"DM Sans"', 'Inter', 'system-ui', 'sans-serif'],
        handwritten: ['"Caveat"', '"Patrick Hand"', 'cursive'],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(36, 85, 60, 0.08)',
        card: '0 2px 12px rgba(38, 55, 44, 0.06)',
        sticky: '0 6px 14px rgba(38, 55, 44, 0.12)',
      },
    },
  },
  plugins: [],
};
