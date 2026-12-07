import type { Config } from "tailwindcss";

// Tailwind reads the same tokens as the design system (src/styles/tokens.css).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: { 700: "var(--charcoal-700)", 900: "var(--charcoal-900)" },
        green: { 50: "var(--green-50)", 300: "var(--green-300)", 600: "var(--green-600)" },
        red: { 50: "var(--red-50)", 600: "var(--red-600)" },
        grey: {
          50: "var(--grey-50)",
          100: "var(--grey-100)",
          300: "var(--grey-300)",
          500: "var(--grey-500)",
          700: "var(--grey-700)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
      },
      borderRadius: {
        tag: "var(--radius-tag)",
        input: "var(--radius-input)",
        card: "var(--radius-card)",
        section: "var(--radius-section)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        rest: "var(--shadow-rest)",
        raised: "var(--shadow-raised)",
      },
      maxWidth: { prose: "680px" },
    },
  },
  plugins: [],
};

export default config;
