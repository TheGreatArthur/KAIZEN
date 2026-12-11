import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  esbuild: { jsx: "automatic" },
  test: {
    environment: "node",
    // Component tests (.tsx) run in jsdom; pure logic stays in node.
    environmentMatchGlobs: [["tests/**/*.test.tsx", "jsdom"]],
    include: ["tests/unit/**/*.test.ts", "tests/content/**/*.test.ts", "tests/components/**/*.test.tsx"],
    setupFiles: ["tests/setup.ts"],
    coverage: { include: ["src/lib/**", "src/features/**/*.ts", "src/stores/**", "src/content/**/*.ts"] },
  },
});
