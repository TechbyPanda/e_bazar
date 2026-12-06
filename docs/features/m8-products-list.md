# M8 — Products: list (simplest)

Status: done
Requested: 2026-12-01 · roadmap M8: "Seeded products come from `GET /api/v1/products`; bad query → 400
with field details (Zod)"

## Goal

After seeding the local database, anyone can call `GET /api/v1/products` and get the newest products as
JSON; a bad query gets a 400 that names each wrong field. This is the first real resource: it sets the
pattern (module layout, validation, response shape, tests) that every later resource copies.

## Acceptance criteria

- [x] `npm run seed -w api` fills the Docker database with 12 sample products; running it again still
      leaves exactly 12
- [x] `GET /api/v1/products` → `200 { "items": [...] }`, newest first, at most 20 items
- [x] Each item has `id`, `name`, `description`, `pricePaise`, `imageUrl`, `stock`, `createdAt`, and no
      `_id` or `__v`
- [x] Empty collection → `200 { "items": [] }`
- [x] `?limit=5` → 5 items
- [x] `?limit=0`, `?limit=51`, `?limit=abc`, `?limit=2.5` → `400 VALIDATION_ERROR` with a `details`
      entry for `limit`
- [x] Unknown query key (`?foo=1`) → `400 VALIDATION_ERROR` with a `details` entry for `foo`
- [x] Repository throws → `500 INTERNAL_ERROR`, `Something went wrong`; the real error is only logged
- [x] Tests (from M7's deferred list): unknown route → 404, broken JSON → 400, body over 100 KB → 413
- [x] `npm run test` passes with Docker stopped; lint, type-check, build pass

## API contract

`GET /api/v1/products`

- Query: `limit` (optional, whole number 1–50, default 20). Any other key is rejected.
- `200` →
  ```json
  {
    "items": [
      {
        "id": "674c1f…",
        "name": "Handwoven cotton tote",
        "description": "…",
        "pricePaise": 49900,
        "imageUrl": "https://picsum.photos/seed/cotton-tote/600/600",
        "stock": 25,
        "createdAt": "2026-12-01T10:00:00.000Z"
      }
    ]
  }
  ```
- `400 VALIDATION_ERROR` → `{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid query",
"details": [{ "field": "limit", "message": "…" }] } }`
- `500 INTERNAL_ERROR` → standard error shape

## Screens

None (the web shows products in M9).

## Data changes

- New collection `products` (Mongoose model `Product`):
  - `name`: string, required, trimmed, 1–120 chars
  - `description`: string, trimmed, up to 2000 chars, default `""`
  - `pricePaise`: integer ≥ 1, required (money in integer paise, per the roadmap)
  - `imageUrl`: string, required
  - `stock`: integer ≥ 0, default 0
  - `createdAt`, `updatedAt`: Mongoose timestamps
- Index `{ createdAt: -1, _id: -1 }` for the newest-first list.
- Seed data: 12 products, Indian marketplace flavour, prices in paise.

## Edge cases

- `insertMany` gives the seeded products almost the same `createdAt`: sort by `_id` too, so the order is
  stable (newest inserted first).
- `?limit=10&limit=20` arrives as an array → 400 (not a number).
- Express 5's `req.query` is a read-only getter: validated values can't be written back onto it.
- Database down: Mongoose buffers the query for up to 10 s and then it fails → 500. Accepted for now (see
  Out of scope).
- Seed with Docker MongoDB stopped → clear message (`Is MongoDB running? docker compose up -d`), exit 1;
  seed with `NODE_ENV=production` → refuses.

## Out of scope

- `page`, `total`, product detail by id (M11)
- Showing products on the web, moving types to `packages/shared` (M9)
- Sellers, categories, search, sorting options (M14, M16)
- Image upload (M15); seed images are placeholder URLs
- Fast 503 when the database is down (later, with production hardening)
- Auth: the endpoint is public

## Decisions

- **Fields:** catalog basics (name, description, pricePaise, imageUrl, stock, timestamps). Chosen
  2026-12-01.
- **Query:** `limit` only, 1–50, default 20; `page` and `total` come in M11. Chosen 2026-12-01.
- **Response wraps the list:** `{ "items": [...] }`, so M11 can add `page` / `total` without breaking
  clients.
- **Seeding:** `npm run seed -w api` deletes all products and inserts 12; run by hand, safe to repeat; no
  auto-seed on startup. Chosen 2026-12-01.
- **Types stay in the API** until the web needs them in M9 (then move to `packages/shared`). Chosen
  2026-12-01.
- **Layout:** feature code in `apps/api/src/modules/products/` with `products.<layer>.ts` files (routes,
  controller, service, repository, model, validator), per `node-ts`. `/health` stays in `routes/` as
  infrastructure. Seed script in `src/db/seed.ts`.
- **Validation:** a generic `middleware/validate.ts` runs a Zod schema on `req.query` before the
  controller; unknown keys rejected (`z.strictObject`). Parsed values go on `res.locals` (because of the
  read-only `req.query`). New error code `VALIDATION_ERROR`, message `Invalid query`.
- **Limits** in `constants/pagination.ts` (`DEFAULT_LIMIT = 20`, `MAX_LIMIT = 50`): app-wide, every list
  will use them.
- **Repository returns plain objects** (`.lean()`, `_id` → `id` string, no `__v`); the API never sends
  Mongoose documents.
- **Placeholder images** from `picsum.photos/seed/<slug>/600/600` (stable per product); M9 allows the host
  in Next.js.
- **Shared test DB helper** (`src/test/testDb.ts`) now that a second test file needs MongoDB.
- **M4's 500 test** uses a mocked products repository that throws (no test-only route in the app).

## Open questions

- None.

## Tickets

### T1 — Product model and seed script

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** —
- **Goal:** `npm run seed -w api` puts 12 sample products into the Docker database.
- **Where:** `apps/api/src/modules/products/products.model.ts` (new), `apps/api/src/db/seed.ts` (new),
  `apps/api/package.json` (`seed` script: `node --env-file-if-exists=.env src/db/seed.ts`), root
  `README.md` and `docs/backend/README.md` (how to seed).
- **Follow:** `src/config/env.ts` for settings (import `env`, never read `process.env`); field rules from
  **Data changes**.
- **Constraints:** seed connects with `mongoose.connect` directly (no retry loop) so a stopped database
  fails fast with `Is MongoDB running? docker compose up -d` and exit 1; refuses when
  `NODE_ENV=production`; deletes products only, then `insertMany`; always disconnects; prints
  `Seeded 12 products`. Model has `timestamps: true` and the `{ createdAt: -1, _id: -1 }` index.
- **Out of scope:** any route, repository or test; other collections.
- **Done when:**
  - [x] `docker compose up -d`, `npm run seed -w api` → `Seeded 12 products`
  - [x] Run it again → `docker compose exec mongo mongosh e_bazar --quiet --eval "db.products.countDocuments()"`
        prints `12`
  - [x] `docker compose stop`, `npm run seed -w api` → the clear message, exit code 1
  - [x] Tests: none (a script run by hand; the model is exercised by T2's tests)
  - [x] Docs: root `README.md` (run locally: seed step) and `docs/backend/README.md` (database: seed)
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — Test DB helper and products repository

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T1
- **Goal:** `listProducts({ limit })` returns plain product objects, newest first, proven by tests against
  an in-memory MongoDB.
- **Where:** `apps/api/src/test/testDb.ts` (new: start/stop a single-node replica set, connect/disconnect
  Mongoose, clear collections), `apps/api/src/routes/health.test.ts` (use the helper),
  `apps/api/src/modules/products/products.repository.ts` (new),
  `apps/api/src/modules/products/products.repository.test.ts` (new).
- **Follow:** the replica-set setup in `routes/health.test.ts` (60 s hook timeout, `disconnectDb()` in
  teardown).
- **Constraints:** `.lean()`, select only the response fields, sort `{ createdAt: -1, _id: -1 }`, map
  `_id` → `id` (string), `createdAt` stays a `Date` (JSON turns it into an ISO string). Export a
  `Product` type for the plain object. The `/ready` 503 test must still run before connecting.
- **Out of scope:** service, controller, routes, validation.
- **Done when:**
  - [x] Tests: newest first (including two products with the same `createdAt`, ordered by `_id`);
        `limit` respected; items have `id` and no `_id` / `__v`; empty collection → `[]`
  - [x] Existing `/health` and `/ready` tests still pass using the helper
  - [x] `docker compose stop`, `npm run test` passes
  - [x] Docs: `docs/backend/README.md` (tests: the shared test DB helper)
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — `GET /api/v1/products` returns products

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T2
- **Goal:** the endpoint returns `{ items }` with the newest 20 products; no query parameters yet.
- **Where:** `apps/api/src/constants/pagination.ts` (new, `DEFAULT_LIMIT`),
  `apps/api/src/modules/products/products.service.ts`, `products.controller.ts`, `products.routes.ts`,
  `products.routes.test.ts` (all new, all small), `apps/api/src/app.ts` (mount under `/api/v1/products`,
  before `notFound`), `docs/backend/api/products.md` (new) and `docs/backend/api/README.md`.
- **Follow:** `routes/health.ts` for the router; node-ts layer rules (controller reads `req`, calls one
  service function, sends the response).
- **Constraints:** service calls the repository with `DEFAULT_LIMIT`; controller sends `200 { items }`.
  This ticket has more files than usual, but each is a few lines; no other behaviour goes in.
- **Out of scope:** query parameters and validation (T4); 404 / 400 / 413 tests (T5).
- **Done when:**
  - [x] `npm run seed -w api`, `npm run dev`, `curl localhost:4000/api/v1/products` → 12 items, newest
        first, fields as in **API contract**
  - [x] Tests: 200 with seeded items in order; empty → `{ "items": [] }`; repository mocked to throw →
        `500 INTERNAL_ERROR` `Something went wrong`, error not in the body (`console.error` spied)
  - [x] Docs: `docs/backend/api/products.md` (format from DOCUMENTING.md, real example values), endpoint
        row in `docs/backend/api/README.md`, "products arrive in M8" note updated
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T4 — Validate the query (`limit`)

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T3
- **Goal:** `?limit=` works within 1–50, and bad or unknown query keys get `400 VALIDATION_ERROR` with
  field details.
- **Where:** `apps/api/src/middleware/validate.ts` (new), `apps/api/src/errors/errorCodes.ts`
  (`VALIDATION_ERROR`), `apps/api/src/constants/pagination.ts` (`MAX_LIMIT`),
  `apps/api/src/modules/products/products.validator.ts` (new), `products.routes.ts`,
  `products.controller.ts`, `products.service.ts`, `products.routes.test.ts`, `docs/backend/api/`.
- **Follow:** `config/env.ts` for Zod style and messages; `errors/AppError.ts` for `details`.
- **Constraints:** `z.strictObject`; `limit` coerced to a whole number 1–`MAX_LIMIT`, default
  `DEFAULT_LIMIT`; each Zod issue → `{ field, message }` (an unknown-keys issue → one entry per key,
  message `Unknown query parameter`); parsed query on `res.locals` (Express 5's `req.query` is read-only);
  the validate middleware throws `AppError(400, VALIDATION_ERROR, "Invalid query", details)` so the
  error handler stays the only writer of errors.
- **Out of scope:** body or params validation (only when an endpoint needs it); `page` (M11).
- **Done when:**
  - [x] `curl "localhost:4000/api/v1/products?limit=5"` → 5 items; `?limit=abc` → 400 with a `limit` detail
  - [x] Tests: `limit=5` → 5; `0`, `51`, `abc`, `2.5`, `limit=1&limit=2` → 400 `limit` detail; `foo=1` →
        400 `foo` detail; no query → default 20
  - [x] Docs: `products.md` (query, 400), error-code table in `docs/backend/api/README.md`
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T5 — Error-shape tests and README check

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T4
- **Goal:** the M4 error shapes are covered by tests, and the docs match the finished milestone.
- **Where:** `apps/api/src/app.test.ts` (new), root `README.md`, `docs/roadmap.md`.
- **Follow:** `routes/health.test.ts` (Supertest, explicit Vitest imports).
- **Constraints:** no database needed for these tests; the 413 body is just over 100 KB of valid JSON.
- **Out of scope:** changing any error behaviour (tests only; a failing test means a bug → `debug`).
- **Done when:**
  - [x] Tests: `GET /nope` → 404 `NOT_FOUND` `Route GET /nope not found`; `POST /health` with `{bad` and
        JSON content type → 400 `INVALID_JSON`; body over 100 KB → 413 `PAYLOAD_TOO_LARGE`; all with
        `details: []`
  - [x] Root `README.md` still accurate (seed step, scripts, docs links); M8 marked `done` in the roadmap
        and M9 `next`
  - [x] `docker compose stop`, `npm run test` passes; type-check, lint and build pass; Prettier passes on
        the changed files
- **Stop:** summarise the diff, mark this ticket and M8 done, and wait.

## Changelog

- 2026-12-01 — Draft created.
- 2026-12-01 — Approved.
- 2026-12-01 — T1 done: `products.model.ts`, `db/seed.ts`, `npm run seed -w api`; field limits are
  constants in the model file (only the model uses them).
- 2026-12-01 — T2 done: `src/test/testDb.ts`, `listProducts` + 5 tests; `health.test.ts` uses the helper.
  Also `tsconfig.build.json` excludes `src/test/` (the helper imports a dev-only package; not in Where).
- 2026-12-01 — T3 done: `GET /api/v1/products` (service, controller, routes, mounted in `app.ts`), 3 endpoint
  tests, `docs/backend/api/products.md`. The 500 test mocks only the repository (`vi.mock` with the real
  implementation by default).
- 2026-12-01 — T4 done: `validateQuery` middleware, `listProductsQuerySchema`, `VALIDATION_ERROR`, `MAX_LIMIT`;
  10 new endpoint tests (also `?limit=` and "invalid query never reaches the repository"). The controller
  types `res.locals.query` through `RequestHandler`'s locals generic instead of a cast.
- 2026-12-01 — T5 done: `src/app.test.ts` (404, 400 INVALID_JSON, 413); README and API README list the seed
  step and a products check; M8 done.
