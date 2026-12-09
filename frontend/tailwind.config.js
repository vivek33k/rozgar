/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F4F4F6",
        card: "#FFFFFF",
        ink: { DEFAULT: "#1C1C1E", 2: "#636366", 3: "#8E8E93" },
        fill: { DEFAULT: "#E9E9EC", 2: "#F0F0F3" },
        accent: { DEFAULT: "#0B6EF5", deep: "#0A5BD0", tint: "#E6F0FE" },
        good: { DEFAULT: "#178043", tint: "#E4F5EA" },
        bad: { DEFAULT: "#D92D20", tint: "#FDE9E7" },
        warn: { DEFAULT: "#A15C07", tint: "#FFF1DB" },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Segoe UI"', 'Roboto', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: "22px", sheet: "28px" },
      boxShadow: {
        soft: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
        float: "0 2px 6px rgba(0,0,0,0.06), 0 24px 60px rgba(0,0,0,0.14)",
      },
      keyframes: {
        shimmer: { "0%,100%": { opacity: "0.55" }, "50%": { opacity: "1" } },
      },
      animation: { shimmer: "shimmer 1.4s ease-in-out infinite" },
    },
  },
  plugins: [],
};
