import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        espresso: "#211D16",
        earth: "#38271F",
        clay: {
          DEFAULT: "#794823",
          hover: "#613819",
        },
        terracotta: "#794823",
        gold: "#B89A60",
        sand: "#D2BCA3",
        ivory: "#F5EFE6",
        limestone: "#E8DFD2",
        porcelain: "#FAF7F2",
        muted: "#75685D",
        cinematic: "#2B261C",
        success: "#3E5C3E",
        warning: "#8A6421",
        error: "#8F3428",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        tamil: ["var(--font-tamil)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        subtle: "var(--shadow-subtle)",
        soft: "var(--shadow-soft)",
      },
    },
  },
  plugins: [],
};

export default config;
