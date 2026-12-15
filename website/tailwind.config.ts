import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#080D18",
        navy: "#101D30",
        "navy-light": "#162640",
        electric: "#16B9E8",
        stadium: "#0C3A2B",
        offwhite: "#F2F4F8",
        slateMuted: "#94A3B8",
        gavel: "#F2B84B",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "editorial-gradient":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(22, 185, 232, 0.14), transparent)",
        "gavel-glow":
          "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(242, 184, 75, 0.12), transparent)",
      },
    },
  },
  plugins: [],
};

export default config;
