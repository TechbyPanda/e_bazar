import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Only source tests: compiled copies in dist/ would otherwise run twice.
    include: ["src/**/*.test.ts"],
    // config/env.ts requires it and the app imports env.ts; tests use the in-memory DB, never this URI.
    env: { MONGODB_URI: "mongodb://unused-in-tests" },
  },
});
