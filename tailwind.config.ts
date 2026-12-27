import type { Config } from "tailwindcss";

const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        // Below this the sidebar collapses to an icon rail.
        wide: "1000px",
      },
      colors: {
        canvas: channel("canvas"),
        sidebar: channel("sidebar"),
        "layer-1": channel("layer-1"),
        "layer-2": channel("layer-2"),
        "layer-3": channel("layer-3"),
        ink: channel("ink"),
        "ink-2": channel("ink-2"),
        "ink-3": channel("ink-3"),
        accent: channel("accent"),
        success: channel("success"),
        danger: channel("danger"),
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        hover: "var(--hover)",
        active: "var(--active)",
      },
      borderWidth: { hair: "0.5px" },
      // Radius follows component role, not size on screen.
      borderRadius: {
        xs: "4px",
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        panel: "28px",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        brand: ["var(--font-montserrat)", "sans-serif"],
        mono: ["var(--font-mono)", "SF Mono", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
