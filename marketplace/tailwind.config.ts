import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "oklch(0.28 0 0)",
        input: "oklch(0.28 0 0)",
        ring: "oklch(0.68 0.16 250)",
        background: "oklch(0.13 0 0)",
        foreground: "oklch(0.95 0 0)",
        primary: {
          DEFAULT: "oklch(0.68 0.16 250)",
          foreground: "oklch(0.98 0 0)",
        },
        secondary: {
          DEFAULT: "oklch(0.22 0 0)",
          foreground: "oklch(0.95 0 0)",
        },
        destructive: {
          DEFAULT: "oklch(0.55 0.22 27)",
          foreground: "oklch(0.98 0 0)",
        },
        muted: {
          DEFAULT: "oklch(0.22 0 0)",
          foreground: "oklch(0.65 0 0)",
        },
        accent: {
          DEFAULT: "oklch(0.68 0.16 250)",
          foreground: "oklch(0.98 0 0)",
        },
        popover: {
          DEFAULT: "oklch(0.18 0 0)",
          foreground: "oklch(0.95 0 0)",
        },
        card: {
          DEFAULT: "oklch(0.18 0 0)",
          foreground: "oklch(0.95 0 0)",
        },
        success: {
          DEFAULT: "oklch(0.65 0.18 145)",
          foreground: "oklch(0.98 0 0)",
        },
        warning: {
          DEFAULT: "oklch(0.75 0.15 80)",
          foreground: "oklch(0.15 0 0)",
        },
      },
      borderRadius: {
        lg: "0.5rem",
        md: "calc(0.5rem - 2px)",
        sm: "calc(0.5rem - 4px)",
      },
      fontFamily: {
        sans: ["Geist", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "monospace"],
      },
    },
  },
  plugins: [],
}
export default config
