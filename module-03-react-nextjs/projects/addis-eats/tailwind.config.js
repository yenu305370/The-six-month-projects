
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#18332d",
        green: {
          DEFAULT: "#17483d",
          light: "#2c6657",
        },
        orange: {
          DEFAULT: "#ee6a36",
          dark: "#d95526",
        },
        cream: {
          DEFAULT: "#f7f1e7",
          dark: "#eee4d4",
        },
        gold: "#f5b544",
        muted: "#6d7b76",
        brandBorder: "rgba(24, 51, 45, 0.12)",
      },
      fontFamily: {
        sans: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
};