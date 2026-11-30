# M6 — Database connection

Status: done
Requested: 2026-11-30 · roadmap M6: "API connects to MongoDB; `GET /ready` says whether the DB is reachable"

## Goal

The API connects to MongoDB at startup and keeps trying if it can't, `GET /ready` reports whether the
database is reachable, and stopping the API closes the connection cleanly.

## Acceptance criteria

- [x] With Docker MongoDB running, `npm run dev` prints `MongoDB connected` after `API listening ...`
- [x] With MongoDB stopped, the API still starts; it prints `MongoDB not reachable, retrying in 5s` and
      connects on its own once MongoDB is back
- [x] `GET /ready` → `200 { "status": "ready" }` when connected
- [x] `GET /ready` → `503 { "error": { "code": "NOT_READY", "message": "Database is not reachable", "details": [] } }`
      when not
- [x] `GET /health` stays `200` whether or not MongoDB is up
- [x] Ctrl+C (SIGINT) or SIGTERM → prints `Shutting down...`, stops accepting requests, closes MongoDB,
      prints `MongoDB closed`, exits with code 0; if that takes over 10 s it exits with code 1
- [x] Lint, type-check and build pass

## API contract

`GET /ready`

- `200` → `{ "status": "ready" }`
- `503` → standard error, `code: "NOT_READY"`, message "Database is not reachable"

## Screens

None.

## Data changes

None (no collections yet). Connection only, to `MONGODB_URI` from settings.

## Edge cases

- MongoDB drops while running → Mongoose reconnects by itself; `/ready` is 503 meanwhile.
- First connection fails → Mongoose does **not** retry the first connect, so `config/db.ts` retries
  every 5 s until it succeeds or the API shuts down.
- Shutdown while still retrying → stop retrying, then exit.
- Connection string never printed (may hold a password).

## Out of scope

- Models, collections, seed data (M8)
- Transactions (cart/checkout milestones)
- Structured logger (`console.info` / `console.error` until then)
- Readiness for other dependencies (none exist yet)

## Decisions

- **Mongoose 9.12.1** (exact; newer 9.12.x/9.13.x releases are under two weeks old).
- **Start even if the DB is down**; `/ready` reflects state (chosen 2026-11-30). Ready = Mongoose
  `connection.readyState === 1`.
- **Retry delay 5 s**, server selection timeout 5 s, shutdown timeout 10 s: all in `constants/server.ts`.
- **`/ready` lives in `routes/health.ts`** next to `/health` (both infrastructure routes, not under `/api/v1`).
- **`NOT_READY`** uses `AppError(503, ...)` directly; a subclass only if a second use appears.
- **Shutdown** on `SIGINT` and `SIGTERM`. On Windows, Ctrl+C is the realistic test; SIGTERM matters in
  containers later.

## Open questions

- None (DB-down behaviour and shutdown chosen on 2026-11-30).

## Tickets

### T1 — Connect at startup, retry until reachable

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** —
- **Goal:** The API connects to MongoDB after it starts listening and keeps retrying while MongoDB is down.
- **Where:** `apps/api/package.json` (add Mongoose), `apps/api/src/config/db.ts` (new),
  `apps/api/src/index.ts`, `apps/api/src/constants/server.ts`.
- **Follow:** `config/env.ts` (config module style).
- **Constraints:** the server starts listening without waiting for the DB; never print the URI.
- **Out of scope:** `/ready` (T2), shutdown (T3).
- **Done when:**
  - [x] `docker compose up -d --wait`, then `npm run dev`: `API listening ...` then `MongoDB connected`
  - [x] `docker compose stop`, restart `npm run dev`: retry message about every 10 s (5 s attempt + 5 s wait), `/health` still 200;
        `docker compose start` → `MongoDB connected` without restarting the API
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T2 — `GET /ready`

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** T1
- **Goal:** `/ready` answers 200 when MongoDB is connected and 503 `NOT_READY` when it isn't.
- **Where:** `apps/api/src/routes/health.ts`, `apps/api/src/config/db.ts` (add `isDbReady`),
  `apps/api/src/errors/errorCodes.ts`.
- **Follow:** `/health` in `routes/health.ts`; `NotFoundError` usage in `middleware/notFound.ts`.
- **Constraints:** the route doesn't touch Mongoose directly; it calls `isDbReady()`.
- **Out of scope:** checks for anything other than MongoDB.
- **Done when:**
  - [x] `http://localhost:4000/ready` → `{"status":"ready"}` with MongoDB up
  - [x] `docker compose stop` → `/ready` shows the 503 `NOT_READY` error; `docker compose start` → 200 again
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T3 — Graceful shutdown

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T2
- **Goal:** Ctrl+C / SIGTERM stops the server, closes MongoDB and exits cleanly (forced after 10 s).
- **Where:** `apps/api/src/index.ts`, `apps/api/src/config/db.ts` (add `disconnectDb`),
  `apps/api/src/constants/server.ts`.
- **Follow:** node-ts/production.md "Graceful shutdown on SIGTERM".
- **Constraints:** handle the signal once (a second Ctrl+C doesn't start a second shutdown); stop
  connection retries.
- **Out of scope:** `unhandledRejection` / `uncaughtException` handlers (logger milestone).
- **Done when:**
  - [x] `npm run build`, `npm run start -w api`, then Ctrl+C: `Shutting down...`, `MongoDB closed`, exits
  - [x] Same with MongoDB stopped (still retrying): exits without hanging
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket and M6 done on the roadmap, and wait.

## Changelog

- 2026-11-30 — Draft created.
- 2026-11-30 — T1: retry message repeats about every 10 s (5 s connection attempt + 5 s wait), not every 5 s;
  "connection lost" is only printed when a live connection drops (Mongoose also emits `disconnected`
  when a first attempt fails).
- 2026-11-30 — T3: fixed a bug from M3. Express 5 passes listen errors (port in use) to the `app.listen`
  callback instead of throwing, so the API printed "API listening" without listening. It now prints
  `Cannot start API on port <n>: ...` and exits with code 1. (M3's edge case assumed a crash.)
- 2026-11-30 — T3: shutdown is also silent about the deliberate disconnect (no "connection lost" line).
