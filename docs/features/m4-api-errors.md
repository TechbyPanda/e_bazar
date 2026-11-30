# M4 — API error handling

Status: done
Requested: 2026-11-30 · "then we gonna error handling"

## Goal

Every API failure comes back in one predictable JSON shape with a stable `code` the web app can switch
on: unknown routes, malformed JSON, too-large bodies and crashes. Field validation (400 with per-field
details) comes in M8 with the first endpoint that takes input.

## Acceptance criteria

- [x] `GET /does-not-exist` → `404`
      `{ "error": { "code": "NOT_FOUND", "message": "Route GET /does-not-exist not found", "details": [] } }`
- [x] `POST` with `Content-Type: application/json` and a broken body (`{bad`) → `400` `code: "INVALID_JSON"`
- [x] JSON body over 100 kB → `413` `code: "PAYLOAD_TOO_LARGE"`
- [x] Any unexpected error → `500` `code: "INTERNAL_ERROR"`, message "Something went wrong"; the real
      error and stack are printed in the API terminal, never in the response
- [x] `GET /health` still returns `200 { "status": "ok" }`
- [x] Lint, type-check and build pass

## API contract

Error shape for every non-2xx response:

```json
{ "error": { "code": "NOT_FOUND", "message": "Human-readable message", "details": [] } }
```

- `code`: one of `NOT_FOUND`, `INVALID_JSON`, `PAYLOAD_TOO_LARGE`, `INTERNAL_ERROR` (more added as
  features need them, e.g. `VALIDATION_ERROR` in M8)
- `details`: always an array; empty unless the error has per-field information

## Screens

None.

## Data changes

None.

## Edge cases

- Error thrown inside an async route: Express 5 forwards rejected promises to the error handler, so no
  wrapper is needed.
- Headers already sent when an error happens → hand off to Express's default handler (it closes the
  connection), don't try to write a second response.
- Body sent without `Content-Type: application/json` is not parsed, so it can't cause `INVALID_JSON`.

## Out of scope

- Field validation / Zod / `validate` middleware (M8)
- Structured logger and request IDs (a later milestone; `console.error` until then)
- helmet, CORS, rate limiting
- A route that crashes on purpose; the 500 path is proven by a test in M7

## Decisions

- **500 response is always generic** ("Something went wrong"), in every environment. The real error
  goes to the terminal with `console.error` until the logger milestone replaces it.
- **Error classes:** `AppError` (status, code, message, details) plus `NotFoundError`; more subclasses
  only when a feature needs them. Error codes live in one constants object in `errors/errorCodes.ts`.
- **Body-parser errors** (malformed JSON, too large) are mapped in the error handler by their `type`
  (`entity.parse.failed`, `entity.too.large`), not turned into `AppError` subclasses.
- **Body limit** `100kb`, in `constants/server.ts`.
- **404 message** includes method and path so it's easy to spot a typo.

## Open questions

- None (scope, 500 detail and how to check 500 chosen on 2026-11-30).

## Tickets

### T1 — Error shape, 404 and 500

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** —
- **Goal:** Unknown routes return the standard 404 error, and any unexpected error returns the
  standard 500.
- **Where:** `apps/api/src/errors/AppError.ts`, `apps/api/src/errors/errorCodes.ts`,
  `apps/api/src/middleware/notFound.ts`, `apps/api/src/middleware/errorHandler.ts`, `apps/api/src/app.ts`.
- **Follow:** `apps/api/src/routes/health.ts` (module style); node-ts section 7 (errors).
- **Constraints:** error handler registered last, `notFound` just before it; classes only for errors;
  `details` always an array.
- **Out of scope:** JSON body parsing (T2), validation, logger.
- **Done when:**
  - [x] `http://localhost:4000/does-not-exist` in the browser shows the 404 JSON from the acceptance criteria
  - [x] `http://localhost:4000/health` still shows `{"status":"ok"}`
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T2 — Malformed and oversized JSON bodies

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T1
- **Goal:** The API parses JSON bodies up to 100 kB and answers bad ones with 400 / 413 in the
  standard shape.
- **Where:** `apps/api/src/app.ts`, `apps/api/src/middleware/errorHandler.ts`,
  `apps/api/src/constants/server.ts`.
- **Follow:** T1's error handler.
- **Constraints:** `express.json({ limit })` registered before the routes.
- **Out of scope:** validation of body fields (M8).
- **Done when:**
  - [x] `curl -i -X POST localhost:4000/health -H "Content-Type: application/json" -d "{bad"` → `400 INVALID_JSON`
  - [x] Sending a 200 kB JSON body (command given in the summary) → `413 PAYLOAD_TOO_LARGE`
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket and M4 done on the roadmap, and wait.

## Changelog

- 2026-11-30 — Draft created. Roadmap M4 goal narrowed: "bad input → 400 with details" moves to M8.
- 2026-11-30 — T2: also added `INVALID_JSON` and `PAYLOAD_TOO_LARGE` to `errors/errorCodes.ts` (codes
  live in one place).
