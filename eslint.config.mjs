import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["components/**/*.tsx", "app/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/#[0-9a-fA-F]{6}\\b/]",
          message: "Use a colour token from docs/10-design-system.md, not a raw hex value.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "convex/_generated/**",
    "design/**",
    "playwright-report/**",
    "next-env.d.ts",
  ]),
]);
