import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        court: {
          night: "#090a0f",
          ink: "#11131d",
          line: "#262b3c",
          electric: "#3ef5c4",
          fire: "#ff674d",
          gold: "#ffd166",
          sky: "#56c7ff"
        }
      },
      boxShadow: {
        glow: "0 0 36px rgba(62,245,196,0.22)"
      }
    }
  },
  plugins: [],
};

export default config;
