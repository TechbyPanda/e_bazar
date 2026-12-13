# In tests, our GraphQL errors were masked as "Something went wrong"

**Date:** 2026-12-06 · **Milestone:** M11 · **Area:** Backend · **Tags:** graphql, vitest, testing, modules

## What happened

The resolver threw a `GraphQLError` with `VALIDATION_ERROR` for `products(limit: 0)`, but the tests got
`Something went wrong` / `INTERNAL_ERROR`. The error mask treated our own error as unexpected.

## Root cause

Two copies of the `graphql` module were loaded, though only one version (17.1.0) is installed. graphql 17
ships a separate build for the `development` export condition (`graphql/__dev__/index.mjs`). Vitest resolves
our source files' imports with that condition; `graphql-yoga`, loaded by Node itself, got the normal build
(`graphql/index.mjs`). So there were two `GraphQLError` classes, and `instanceof GraphQLError` was `false`
for errors made by the other one. Found by logging what the mask received
(`inst=false`, `originalError` instance of ours), then `import.meta.resolve("graphql")` inside a test.
`npm run dev` and production were fine: plain Node resolves both imports to the same file.

## Fix

`apps/api/vitest.config.ts`: `ssr.resolve.conditions: ["module", "node"]`, so tests resolve packages the way
Node does. All tests, and the dev server, then agree.

## Lesson

If `instanceof` fails for a class that "must" match, check whether two copies of the module are loaded
(`import.meta.resolve` from each side). The cause can be export conditions, not only duplicate versions.

## Interview angle

A test failed only under the test runner. I proved two instances of one library were loaded, traced it to
an export condition the runner adds, and fixed the resolution rather than replacing `instanceof` with a
workaround, so tests run the same code paths as production.

[← All entries](README.md)
