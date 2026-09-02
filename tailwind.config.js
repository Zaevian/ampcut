/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        bp: '760px',
      },
      colors: {
        bg: '#050608',
        'bg-2': '#0a0d10',
        ink: '#eef4f4',
        muted: '#8a9396',
        orange: '#e85c2a',
        'orange-2': '#ff7a45',
        teal: '#2ec4b6',
        'teal-2': '#5eead4',
        line: 'rgba(238,244,244,.11)',
        glass: 'rgba(5,6,8,.52)',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        body: ['Sora', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
