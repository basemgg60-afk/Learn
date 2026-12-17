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
        bg: {
          primary: "#000000",
          secondary: "#0A0A0A",
          card: "#121212",
          elevated: "#1A1A1A",
        },
        text: {
          primary: "#F5F5F5",
          secondary: "#A3A3A3",
        },
        lemon: {
          DEFAULT: "#D4FF00",
          dim: "#A8CC00",
          glow: "rgba(212,255,0,0.15)",
        },
        success: "#D4FF00",
        error: "#FF4D4D",
        locked: "#2A2A2A",
        border: "#262626",
      },
      fontFamily: {
        cairo: ["Cairo", "sans-serif"],
        ibm: ["IBM Plex Sans Arabic", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      borderRadius: {
        field: "4px",
        btn: "8px",
        card: "12px",
        modal: "16px",
      },
      transitionDuration: {
        hover: "150ms",
        menu: "250ms",
        page: "400ms",
      },
      spacing: {
        "4.5": "18px",
      },
    },
  },
  plugins: [],
};
export default config;
