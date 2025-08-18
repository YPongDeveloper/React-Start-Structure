/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'ui-sans-serif',
          '-apple-system',
          'system-ui',
          'Segoe UI',
          'Helvetica',
          'Apple Color Emoji',
          'Arial',
          'sans-serif',
          'Segoe UI Emoji',
          'Segoe UI Symbol',
        ],
      },
      lineHeight: {
        base: '1.5',
      },
      tabSize: {
        4: '4',
      },
      colors:{
        light:{

        },
        dark: {
          background: '#222831',
          text: '#EEEEEE',
          primary: '#393E46',
          secondary: '#00ADB5',
          prior: '#9CD85C',
        },
      },
      animation: {
        dotBlink: 'dotBlink 1.5s infinite',
      },
      keyframes: {
        dotBlink: {
          '0%': { content: '."' },
          '33%': { content: '".."' },
          '66%': { content: '"..."' },
          '100%': { content: '."' },
        },
      },
    },
  },
  plugins: [],
}