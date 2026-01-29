/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'didit-teal': '#0cc0df',
        'didit-yellow': '#ffde59',
      },
    },
  },
  plugins: [],
}

