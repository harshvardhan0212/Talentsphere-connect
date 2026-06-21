/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#102a2e",
        cream: "#f7f3e8",
        coral: "#ef795e",
        mint: "#b8dfcf",
      },
      boxShadow: {
        soft: "0 24px 70px -35px rgba(16, 42, 46, 0.45)",
      },
    },
  },
  plugins: [],
};
