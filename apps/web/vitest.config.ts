import { defineConfig } from "vitest/config";

export default defineConfig({
  // tsconfig.json keeps JSX for Next.js ("preserve"); tests compile it to React's automatic runtime.
  oxc: { jsx: { runtime: "automatic" } },
  // Tests import with `@/` like the app does (paths from tsconfig.json).
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/.next/**"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
