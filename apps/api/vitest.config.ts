import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Only source tests: compiled copies in dist/ would otherwise run twice.
    include: ["src/**/*.test.ts"],
  },
});
