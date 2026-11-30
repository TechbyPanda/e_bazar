# M5 — API settings check

Status: done
Requested: 2026-11-30 · roadmap M5: "API refuses to start with a clear message when a setting is missing"

## Goal

The API reads its settings from environment variables in one place, checks them at startup, and stops
with a readable list of problems if any are missing or wrong. In development it reads them from
`apps/api/.env`.

## Acceptance criteria

- [x] Without `MONGODB_URI`, the API prints the problem and exits instead of starting:
      `     Invalid API settings:
      - MONGODB_URI: required
    `
- [x] `PORT=abc` → exits with `PORT: must be a whole number between 1 and 65535`
- [x] `NODE_ENV=staging` → exits with `NODE_ENV: must be one of development, test, production`
- [x] With valid settings the API starts as before; `PORT` defaults to `4000`, `NODE_ENV` to `development`
- [x] `apps/api/.env.example` lists every variable name with a safe example value and no secrets
- [x] A local `apps/api/.env` is read by `npm run dev` and `npm run start -w api`; it is git-ignored
- [x] Lint, type-check and build pass

## API contract

None (no routes change).

## Screens

None.

## Data changes

None. `MONGODB_URI` is checked now but first used in M6.

## Edge cases

- Several problems at once → all are listed, not just the first.
- Values never printed (a bad `MONGODB_URI` may contain a password); only names and what's wrong.
- `process.env` read only in `config/env.ts`; everything else imports the parsed `env` object.

## Out of scope

- Connecting to MongoDB (M6)
- CORS origin, cookie secret and other settings (added by the milestone that needs them)
- Settings for the web app

## Decisions

- **Settings:**
  | Name          | Required | Default       | Rule                                         |
  | ------------- | -------- | ------------- | -------------------------------------------- |
  | `NODE_ENV`    | no       | `development` | `development` \| `test` \| `production`      |
  | `PORT`        | no       | `4000`        | whole number 1–65535                         |
  | `MONGODB_URI` | yes      | —             | starts with `mongodb://` or `mongodb+srv://` |
- **Zod 4.6.7** (exact) validates them; the `Env` type is inferred from the schema. M8 reuses Zod for
  request validation.
- **On failure:** print the list with `console.error` and `process.exit(1)` before anything else runs
  (the logger doesn't exist yet, and can't be configured without settings anyway).
- **`.env` loading:** Node's built-in `--env-file-if-exists=.env` in the `dev` and `start` scripts, no
  `dotenv`. Real environment variables win over the file, so production sets them normally.
- **Turborepo strict env mode** hides shell variables from tasks unless listed; `turbo.json` gets
  `passThroughEnv` for these three names on the `dev` task so `$env:PORT=5000; npm run dev` works.
- `PORT` moves out of `constants/server.ts` into the settings.

## Open questions

- None (settings, validator and `.env` loading chosen on 2026-11-30).

## Tickets

### T1 — Settings check at startup

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** —
- **Goal:** The API validates `NODE_ENV`, `PORT` and `MONGODB_URI` at startup and exits with a readable
  list when they're wrong.
- **Where:** `apps/api/package.json` (add Zod), `apps/api/src/config/env.ts` (new),
  `apps/api/src/index.ts`, `apps/api/src/constants/server.ts` (remove `PORT`).
- **Follow:** node-ts section 4 (`config/` = env parsed and validated at startup, fail fast).
- **Constraints:** `process.env` read only in `config/env.ts`; never print values; list every problem.
- **Out of scope:** `.env` file loading and `turbo.json` (T2).
- **Done when:**
  - [x] `npm run dev` now stops the API with `MONGODB_URI: required` (expected until T2)
  - [x] In PowerShell from `apps/api`: `$env:MONGODB_URI="mongodb://localhost:27017/e_bazar"; node src/index.ts`
        starts the API; adding `$env:PORT="abc"` shows the PORT error instead
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T2 — Local `.env` file

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** T1
- **Goal:** `npm run dev` reads `apps/api/.env`, and shell variables reach the API through Turborepo.
- **Where:** `apps/api/package.json` (scripts), `apps/api/.env.example` (new), `turbo.json`.
- **Follow:** T1's settings table (same names and examples).
- **Constraints:** `.env.example` has names and safe local values only; `.env` stays git-ignored
  (already in `.gitignore`).
- **Out of scope:** any new setting.
- **Done when:**
  - [x] Copy `apps/api/.env.example` to `apps/api/.env`, run `npm run dev` from the root: both apps start
  - [x] `git status` doesn't show `apps/api/.env`
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket and M5 done on the roadmap, and wait.

## Changelog

- 2026-11-30 — Draft created.
