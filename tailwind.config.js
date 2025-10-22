/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        colegioPink: '#ff6fa3',
        colegioBlue: '#0f172a'
      }
    },
  },
  plugins: [],
}
