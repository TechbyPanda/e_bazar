# M3 — API runs: `GET /health`

Status: in-progress
Requested: 2026-11-30 · "for backend, creating a health API ... that's it"

## Goal

Running `npm run dev` from the root starts the API next to the web app, and opening
`http://localhost:4000/health` returns `{ "status": "ok" }`. It proves the backend runs; nothing else.

## Acceptance criteria

- [ ] `npm run dev` starts both apps; the API logs that it is listening on port 4000
- [ ] `GET http://localhost:4000/health` → `200` with body `{ "status": "ok" }`
- [ ] Editing an API file restarts the API automatically (watch mode)
- [ ] `npm run build` compiles the API to `apps/api/dist`, and `npm run start -w api` runs it
- [ ] Lint, type-check and build pass from the root

## API contract

`GET /health`

- Request: none
- `200` → `{ "status": "ok" }`

(Other paths get Express's default 404 for now; the standard error shape comes in M4.)

## Screens

None.

## Data changes

None (database is M6).

## Edge cases

- Port 4000 already in use → Node's `EADDRINUSE` error and exit (readable messages come with M5).

## Out of scope

- Error handling and the standard error shape (M4)
- Env/settings validation (M5), database and `/ready` (M6), tests (M7)
- helmet, CORS, logger, graceful shutdown (each added in the milestone that needs it)
- Web calling the API (M9)

## Decisions

- **Runtime:** Node 24 runs `.ts` directly (`node --watch src/index.ts`), no extra tool. So the code
  uses only TypeScript that Node can strip (no `enum`, `namespace`, parameter properties), enforced by
  `erasableSyntaxOnly`; relative imports end in `.ts`.
- **Build:** `tsc` emits JavaScript to `dist/` (rewriting `.ts` imports to `.js`); `start` runs
  `node dist/index.js`.
- **Express 5.3.0**, `@types/express` 5.0.6, `@types/node` 24.x (matches Node 24).
- **Port:** `4000`, in `src/constants/server.ts` until M5 adds validated settings.
- **App vs server split** from the start: `src/app.ts` builds the app (so M7 tests can import it),
  `src/index.ts` only starts listening.
- **Startup message:** plain `console.info` for now, the only console call; replaced by the logger
  when logging arrives.

## Open questions

- None (scope, runner and web/API separation chosen on 2026-11-30).

## Tickets

### T1 — API package starts

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** —
- **Goal:** `apps/api` exists and `npm run dev` starts an Express server on port 4000.
- **Where:** `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/eslint.config.js`,
  `apps/api/src/index.ts`, `apps/api/src/constants/server.ts`.
- **Follow:** `packages/shared` (package setup), `packages/typescript-config/node.json`.
- **Constraints:** exact dependency versions; scripts `dev`, `build`, `start`, `lint`, `check-types`;
  ESM (`"type": "module"`).
- **Out of scope:** any route.
- **Done when:**
  - [x] `npm run dev` from the root shows `API listening on http://localhost:4000` next to the web app
  - [x] `http://localhost:4000/` in the browser shows Express's "Cannot GET /" (server is up)
  - [x] Saving `src/index.ts` restarts the API
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T2 — Health route

- **Status:** in-progress
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T1
- **Goal:** `GET /health` answers `{ "status": "ok" }`.
- **Where:** `apps/api/src/app.ts` (new), `apps/api/src/routes/health.ts` (new), `apps/api/src/index.ts`.
- **Follow:** node-ts folder structure (`app.ts` / `index.ts` split, `routes/health.ts`).
- **Constraints:** `/health` is not under `/api/v1` (infrastructure route); the router is the file's
  default export.
- **Out of scope:** `/ready`, `/api/v1` router, error handler.
- **Done when:**
  - [ ] `http://localhost:4000/health` in the browser shows `{"status":"ok"}` (status 200)
  - [ ] `npm run build` then `npm run start -w api` serves the same response
  - [ ] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket and M3 done on the roadmap, and wait.

## Changelog

- 2026-11-30 — Draft created.
- 2026-11-30 — T1: also added `globals` (dev) to the API for Node globals in ESLint.
