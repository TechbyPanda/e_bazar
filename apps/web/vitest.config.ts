import { defineConfig } from "vitest/config";

export default defineConfig({
  // tsconfig.json keeps JSX for Next.js ("preserve"); tests compile it to React's automatic runtime.
  oxc: { jsx: { runtime: "automatic" } },
  // Tests import with `@/` like the app does (paths from tsconfig.json).
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    // `npm run verify` runs the web and API tests side by side: half the processors each.
    maxWorkers: "50%",
    // Typing into a form takes 1-2 s, and longer than the default 5 s when the computer is busy.
    testTimeout: 15_000,
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/.next/**"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
