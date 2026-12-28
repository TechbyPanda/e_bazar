import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve packages the way Node does (no "development" condition). Otherwise source files get graphql's
  // __dev__ build while graphql-yoga, loaded by Node, gets the normal one: two GraphQLError classes, and
  // instanceof fails across them.
  ssr: { resolve: { conditions: ["module", "node"] } },
  test: {
    environment: "node",
    // Only source tests: compiled copies in dist/ would otherwise run twice.
    include: ["src/**/*.test.ts"],
    // config/env.ts requires it and the app imports env.ts; tests use the in-memory DB, never this URI.
    // Password hashing is slow on purpose, and the test files run side by side.
    testTimeout: 20_000,
    env: { MONGODB_URI: "mongodb://unused-in-tests" },
  },
});
