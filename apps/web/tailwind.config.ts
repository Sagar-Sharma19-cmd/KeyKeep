import type { Config } from "tailwindcss";

const token = (name: string) => `hsl(var(--${name}))`;

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: token("background"),
        foreground: token("foreground"),
        card: { DEFAULT: token("card"), foreground: token("card-foreground") },
        popover: { DEFAULT: token("popover"), foreground: token("popover-foreground") },
        primary: {
          DEFAULT: token("primary"),
          hover: token("primary-hover"),
          foreground: token("primary-foreground"),
        },
        secondary: { DEFAULT: token("secondary"), foreground: token("secondary-foreground") },
        muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
        brand: { DEFAULT: token("brand"), foreground: token("brand-foreground") },
        accent: { DEFAULT: token("accent"), foreground: token("accent-foreground") },
        destructive: {
          DEFAULT: token("destructive"),
          foreground: token("destructive-foreground"),
          subtle: token("destructive-subtle"),
        },
        success: { DEFAULT: token("success"), subtle: token("success-subtle") },
        warning: { DEFAULT: token("warning"), subtle: token("warning-subtle") },
        info: { DEFAULT: token("info"), subtle: token("info-subtle") },
        border: token("border"),
        input: token("input"),
        ring: token("ring"),
        sidebar: {
          DEFAULT: token("sidebar"),
          foreground: token("sidebar-foreground"),
          border: token("sidebar-border"),
          accent: token("sidebar-accent"),
          "accent-foreground": token("sidebar-accent-foreground"),
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      // Named by role. lib/utils/cn.ts lists these names too.
      fontSize: {
        display: ["clamp(2rem, 10.8vw, 8rem)", { lineHeight: "0.94", letterSpacing: "-0.045em" }],
        headline: ["clamp(2rem, 1.4rem + 2.4vw, 3.5rem)", { lineHeight: "1.04", letterSpacing: "-0.035em" }],
        title: ["1.75rem", { lineHeight: "2.125rem", letterSpacing: "-0.025em" }],
        page: ["1.375rem", { lineHeight: "1.75rem", letterSpacing: "-0.02em" }],
        heading: ["1rem", { lineHeight: "1.5rem", letterSpacing: "-0.01em" }],
        lead: ["1.125rem", { lineHeight: "1.75rem" }],
        body: ["0.875rem", { lineHeight: "1.375rem" }],
        small: ["0.8125rem", { lineHeight: "1.25rem" }],
        meta: ["0.75rem", { lineHeight: "1rem" }],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
      },
      boxShadow: {
        raised: "var(--shadow-raised)",
        overlay: "var(--shadow-overlay)",
      },
      transitionDuration: {
        DEFAULT: "var(--duration-fast)",
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
      },
      transitionTimingFunction: {
        DEFAULT: "var(--ease-out)",
      },
      keyframes: {
        "pop-in": {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "none" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        "pop-in": "pop-in var(--duration-fast) var(--ease-out)",
        "toast-in": "toast-in var(--duration-slow) var(--ease-out)",
      },
    },
  },
  plugins: [],
};

export default config;
