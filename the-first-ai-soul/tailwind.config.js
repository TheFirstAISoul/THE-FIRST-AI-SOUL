/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        abyss: {
          DEFAULT: "#0A192F",
          950: "#050D1A",
          900: "#0A192F",
          800: "#0F2440",
          700: "#16325A",
        },
        neon: {
          DEFAULT: "#00FFFF",
          soft: "#7DF9FF",
          dim: "#00B8C4",
        },
        silver: {
          DEFAULT: "#C0C8D4",
          light: "#E6EBF2",
          dark: "#8892A6",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      boxShadow: {
        neon: "0 0 12px rgba(0,255,255,.55), 0 0 32px rgba(0,255,255,.25)",
        "neon-sm": "0 0 8px rgba(0,255,255,.45)",
      },
    },
  },
  plugins: [],
};
