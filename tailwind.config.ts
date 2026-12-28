import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        vino: {
          950: "#17040c",
          900: "#2a0714",
          800: "#420b20",
          700: "#5e102d",
          600: "#7d163a",
        },
        carmin: { DEFAULT: "#b31b38", claro: "#ff8a80" },
        rosa: { DEFAULT: "#f6ded7", medio: "#e3b8b0" },
        oro: "#f4b23c",
        cobalto: "#1f3f8f",
        mexicano: "#b8155a",
        // Colores del diseño anterior, usados todavía por sus componentes.
        secondary: "#EE4A5D",
        darkBg: "#2A373D",
      },
      // Los tamaños grandes solo se usan con la fuente pixel, que pide un interlineado cerrado.
      fontSize: {
        "4xl": ["2.25rem", "0.9"],
        "5xl": ["3rem", "0.85"],
        "6xl": ["3.75rem", "0.85"],
        "7xl": ["4.5rem", "0.85"],
      },
      fontFamily: {
        sans: ["var(--font-texto)", "system-ui", "sans-serif"],
        pixel: ["var(--font-pixel)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [plugin(({ addVariant }) => addVariant("pointer-fine", "@media (pointer: fine)"))],
};
export default config;
