/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: { colors: { navy: '#101c3a', ink: '#17233d', mist: '#f4f7fb' }, boxShadow: { soft: '0 12px 35px rgba(15,23,42,.06)' } } },
  plugins: [],
}
