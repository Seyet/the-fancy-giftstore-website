/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1E40AF", // deep blue
          light: "#3B82F6",
          dark: "#1E3A8A",
        },
        secondary: {
          DEFAULT: "#F97316", // bright orange
          light: "#FB923C",
          dark: "#C2410C",
        },
        background: "#FFFFFF",
      },
    },
  },
  plugins: [],
}
