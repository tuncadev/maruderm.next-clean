import { resolve } from "node:path";

const config = {
  plugins: {
    [resolve("scripts/snow-backgrounds.cjs")]: { brightness: 0.9 },
    "@tailwindcss/postcss": {},
  },
};

export default config;
