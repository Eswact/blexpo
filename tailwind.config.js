/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/app/**/*.{js,jsx,ts,tsx}', './src/components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#F2FDFF',
        text: '#323234',
        darkBg: '#1F2324',
        darkText: '#FDFDFD',
        accept: '#4CAF50',
        cancel: '#DC3545',
        main: '#392F5A',
        second: '#E83F6F',
        third: '#FFBF00',
        fourth: '#858AE3',
        surface: '#FFFFFF',
        darkSurface: '#2A2E30',
      },
    },
  },
  plugins: [],
};
