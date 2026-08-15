import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        "ink-muted": "#64748b",
        blue: "#2563eb",
        "blue-deep": "#1d4ed8",
        "blue-soft": "#eff6ff",
        "bg-soft": "#f8fafc",
        line: "#e2e8f0",
        live: "#22c55e",
      },
      fontFamily: {
        display: ["ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;