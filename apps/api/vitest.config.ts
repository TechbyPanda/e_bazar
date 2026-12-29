import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve packages the way Node does (no "development" condition). Otherwise source files get graphql's
  // __dev__ build while graphql-yoga, loaded by Node, gets the normal one: two GraphQLError classes, and
  // instanceof fails across them.
  ssr: { resolve: { conditions: ["module", "node"] } },
  test: {
    environment: "node",
    // `npm run verify` runs the web and API tests side by side: half the processors each.
    maxWorkers: "50%",
    // Only source tests: compiled copies in dist/ would otherwise run twice.
    include: ["src/**/*.test.ts"],
    // Starts the one MongoDB that the test files share.
    globalSetup: ["src/test/globalSetup.ts"],
    // Password hashing is slow on purpose, and the test files run side by side.
    testTimeout: 20_000,
    // config/env.ts requires it and the app imports env.ts; tests use the in-memory DB, never this URI.
    env: {
      MONGODB_URI: "mongodb://unused-in-tests",
      JWT_SECRET: "a-secret-that-only-the-tests-use-1234",
      REDIS_URL: "redis://unused-in-tests",
      SMTP_URL: "smtp://unused-in-tests",
      MAIL_FROM: "shop@example.com",
      DEMO_PAYMENTS: "on",
    },
  },
});
