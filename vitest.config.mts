import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = { "@": fileURLToPath(new URL(".", import.meta.url)) };

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: "unit", include: ["tests/unit/**/*.test.{ts,tsx}"], environment: "node" },
      },
      {
        resolve: { alias },
        test: {
          name: "convex",
          // Hashing a password takes about half a second on purpose, and some tests need several
          testTimeout: 20_000,
          include: ["convex/**/*.test.ts"],
          environment: "edge-runtime",
          // Convex components ship their test helpers as TypeScript
          server: { deps: { inline: [/convex-test/, /@convex-dev/] } },
        },
      },
    ],
  },
});
