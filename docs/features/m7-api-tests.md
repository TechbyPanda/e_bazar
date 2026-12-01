# M7 — API tests setup

Status: done
Requested: 2026-11-30 · roadmap M7: "`npm run test` runs one API test (`/health`)"

## Goal

`npm run test` from the repo root runs the API's tests: `/health` answers 200, and `/ready` answers 200
with a database and 503 without one, all without Docker running.

## Acceptance criteria

- [x] `npm run test` (root) runs the API tests through Turborepo and they pass
- [x] `npm run test -w api` runs the same tests from the API alone
- [x] Test: `GET /health` → `200 { "status": "ok" }`
- [x] Test: `GET /ready` → `200 { "status": "ready" }` when connected to a test MongoDB
- [x] Test: `GET /ready` → `503` with the standard error (`code: "NOT_READY"`) when not connected
- [x] Tests pass with Docker MongoDB stopped (they start their own throwaway MongoDB)
- [x] `npm run build` puts no test files in `apps/api/dist`; type-check still covers test files
- [x] Lint, type-check and build pass

## API contract

No new endpoints. Tests check the existing `/health` and `/ready` contracts from M3 and M6.

## Screens

None.

## Data changes

None. Tests use an in-memory MongoDB replica set that is thrown away after the run.

## Edge cases

- First test run downloads a MongoDB binary (~100 MB, cached in the user's home folder afterwards); the
  first run is slow, later runs are fast.
- Compiled copies of tests in `dist/` would run twice: Vitest only looks in `src/`.
- The app must be importable without settings: tests import `app.ts`, which never reads `env`. Tests
  needing settings come later.

## Out of scope

- Error-shape tests: 404, malformed JSON 400, 413, and the generic 500 promised in M4 (see Open questions)
- Env validation unit tests (would need `loadEnv` refactored so it doesn't exit the process)
- Coverage reports and thresholds
- Web tests (M10), CI (M12)

## Decisions

- **Vitest 5.1.0** as the runner (chosen 2026-11-30); same runner the web app will use in M10.
- **Supertest 7.3.2** + **@types/supertest 7.2.1** to call the app over HTTP without opening a port.
- **mongodb-memory-server 11.3.0** (chosen 2026-11-30), started as a single-node **replica set** to match
  Docker (`rs0`), with **MongoDB 8.0** to match `docker-compose.yml`. No Docker needed for tests.
- All versions exact and at least two weeks old (newer vitest 5.1.1/5.1.2 and mongodb-memory-server
  11.4.0 are too new).
- **Test files next to the code** (chosen 2026-11-30): `src/routes/health.test.ts`.
- **Build excludes tests** via `tsconfig.build.json`; `tsconfig.json` keeps them so `check-types` checks them.
- **Helpers imported explicitly** from `vitest` (no globals).

## Open questions

- None. Error-shape tests (incl. the 500 promised in M4) go to M8, the default, approved 2026-11-30.

## Tickets

### T1 — Vitest runs a `/health` test

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** —
- **Goal:** `npm run test` runs one passing Supertest test for `GET /health`.
- **Where:** `apps/api/package.json` (vitest, supertest, @types/supertest; `test` script),
  `apps/api/vitest.config.ts` (new), `apps/api/src/routes/health.test.ts` (new).
- **Follow:** node-ts/testing.md "Endpoints"; import `app` from `../app.ts` as `index.ts` does.
- **Constraints:** Vitest includes `src/**/*.test.ts` only; no globals; no port opened.
- **Out of scope:** `/ready` tests (T3), build changes (T2).
- **Done when:**
  - [x] `npm run test` (root) → 1 test passed
  - [x] Change the expected status in the test to 500 → it fails with a clear diff; restore → passes
  - [x] Lint and type-check pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T2 — Keep tests out of the build

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** T1
- **Goal:** `npm run build` emits no test files, while `check-types` still type-checks them.
- **Where:** `apps/api/tsconfig.build.json` (new, extends `tsconfig.json`, excludes `**/*.test.ts`),
  `apps/api/package.json` (`build` uses `tsconfig.build.json`).
- **Follow:** the existing `apps/api/tsconfig.json`.
- **Constraints:** `check-types` keeps using `tsconfig.json`.
- **Out of scope:** any other build change.
- **Done when:**
  - [x] `npm run build` → `apps/api/dist/routes/` has `health.js` but no `health.test.js`
  - [x] A type error added to `health.test.ts` makes `npm run check-types` fail; remove it → passes
  - [x] `npm run start -w api` still starts the API
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T3 — `/ready` tests with an in-memory MongoDB

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T2
- **Goal:** `/ready` is tested both ways against a throwaway MongoDB replica set.
- **Where:** `apps/api/package.json` (mongodb-memory-server; MongoDB 8.0 binary version),
  `apps/api/src/routes/health.test.ts`.
- **Follow:** T1's `/health` test.
- **Constraints:** start the replica set once for the file and stop it after; disconnect Mongoose after
  the tests so Vitest exits; never use the Docker database.
- **Out of scope:** a shared test-DB helper (only when a second test file needs one).
- **Done when:**
  - [x] `docker compose stop`, then `npm run test` → 3 tests passed (`/health`, `/ready` 200, `/ready` 503)
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket and M7 done on the roadmap, and wait.

## Changelog

- 2026-11-30 — Draft created.
- 2026-11-30 — Approved; error-shape tests moved to M8.
- 2026-11-30 — T1 done.
- 2026-12-01 — T2 done: `tsconfig.build.json` keeps tests out of `dist/`.
- 2026-12-01 — T3 done: `/ready` tested both ways against an in-memory replica set; M7 done. MongoDB
  binary pinned to 8.0.38 via `config.mongodbMemoryServer.version` in `apps/api/package.json` (read at
  test time from `apps/api`; the package's postinstall reads the root `package.json` and would fetch the
  default 8.2.6, so install it with `MONGOMS_DISABLE_POSTINSTALL=1`). Replica-set start gets a 60s hook
  timeout. Teardown uses the app's `disconnectDb()` so it logs a clean close.
