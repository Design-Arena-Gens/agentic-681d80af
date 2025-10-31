import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        blossom: {
          50: "#fff7fb",
          100: "#ffe6f3",
          200: "#ffcce8",
          300: "#f9a8d4",
          400: "#f472b6",
          500: "#ec4899",
          600: "#db2777",
          700: "#be185d",
          800: "#9d174d",
          900: "#831843"
        },
        midnight: {
          950: "#030712"
        }
      },
      boxShadow: {
        shimmer: "0 20px 45px -35px rgba(236, 72, 153, 0.5)"
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
