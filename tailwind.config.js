/** @type {import('tailwindcss').Config} */
// Tailwind v3 translation of the 3d-experience-studio `@theme inline` block
// (src/styles.css). The reference runs Tailwind v4, where every spacing /
// duration / radius step is generated from the base unit and where the colour
// tokens are full `oklch(...)` values. Here the tokens stay as bare oklch
// triples (`oklch(var(--token) / <alpha-value>)`) so opacity modifiers keep
// working; `--border` and `--input` carry their reference alpha through
// `--border-alpha` / `--input-alpha`.
const spacingSteps = {};
for (let i = 1; i <= 96; i += 1) {
  spacingSteps[i] = `${i * 0.25}rem`;
}

module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      fontFamily: {
        // ELYSIUM design system — obsidian + divine gold
        sans: ["Rajdhani", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Orbitron", "ui-sans-serif", "system-ui", "sans-serif"],
        label: ["Chakra Petch", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      spacing: spacingSteps,
      transitionDuration: {
        400: "400ms",
      },
      borderRadius: {
        sm: "calc(var(--radius) - 4px)",
        md: "calc(var(--radius) - 2px)",
        lg: "var(--radius)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 12px)",
        "4xl": "calc(var(--radius) + 16px)",
      },
      colors: {
        background: "oklch(var(--background) / <alpha-value>)",
        foreground: "oklch(var(--foreground) / <alpha-value>)",
        card: {
          DEFAULT: "oklch(var(--card) / <alpha-value>)",
          foreground: "oklch(var(--card-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "oklch(var(--popover) / <alpha-value>)",
          foreground: "oklch(var(--popover-foreground) / <alpha-value>)",
        },
        primary: {
          DEFAULT: "oklch(var(--primary) / <alpha-value>)",
          foreground: "oklch(var(--primary-foreground) / <alpha-value>)",
          glow: "oklch(var(--primary-glow) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "oklch(var(--secondary) / <alpha-value>)",
          foreground: "oklch(var(--secondary-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "oklch(var(--muted) / <alpha-value>)",
          foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "oklch(var(--accent) / <alpha-value>)",
          foreground: "oklch(var(--accent-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "oklch(var(--destructive) / <alpha-value>)",
          foreground: "oklch(var(--destructive-foreground) / <alpha-value>)",
        },
        victory: "oklch(var(--victory) / <alpha-value>)",
        defeat: "oklch(var(--defeat) / <alpha-value>)",
        ember: "oklch(var(--ember) / <alpha-value>)",
        discord: "oklch(var(--discord) / <alpha-value>)",
        border: "oklch(var(--border) / calc(var(--border-alpha) * <alpha-value>))",
        input: "oklch(var(--input) / calc(var(--input-alpha) * <alpha-value>))",
        ring: "oklch(var(--ring) / <alpha-value>)",
        chart: {
          1: "oklch(var(--chart-1) / <alpha-value>)",
          2: "oklch(var(--chart-2) / <alpha-value>)",
          3: "oklch(var(--chart-3) / <alpha-value>)",
          4: "oklch(var(--chart-4) / <alpha-value>)",
          5: "oklch(var(--chart-5) / <alpha-value>)",
        },
        sidebar: {
          DEFAULT: "oklch(var(--sidebar) / <alpha-value>)",
          foreground: "oklch(var(--sidebar-foreground) / <alpha-value>)",
          primary: "oklch(var(--sidebar-primary) / <alpha-value>)",
          "primary-foreground": "oklch(var(--sidebar-primary-foreground) / <alpha-value>)",
          accent: "oklch(var(--sidebar-accent) / <alpha-value>)",
          "accent-foreground": "oklch(var(--sidebar-accent-foreground) / <alpha-value>)",
          border:
            "oklch(var(--sidebar-border) / calc(var(--sidebar-border-alpha) * <alpha-value>))",
          ring: "oklch(var(--sidebar-ring) / <alpha-value>)",
        },
      },
      ringOffsetColor: {
        background: "oklch(var(--background) / <alpha-value>)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
