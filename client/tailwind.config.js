/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e6ff",
          400: "#5b8cff",
          500: "#3366ff",
          600: "#274fd1",
          700: "#1f3da3",
        },
      },
      backdropBlur: { xs: "2px" },
    },
  },
  plugins: [],
};
