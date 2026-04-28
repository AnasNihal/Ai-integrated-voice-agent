import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        orbitron: ["Orbitron", "sans-serif"],
        inter: ["Inter", "sans-serif"],
      },
      colors: {
        space: "#080810",
        neonPurple: "#c084fc",
        electricCyan: "#22d3ee",
        hotPink: "#f472b6",
      },
      boxShadow: {
        neon: "0 0 28px rgba(192, 132, 252, 0.35)",
        cyan: "0 0 24px rgba(34, 211, 238, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
