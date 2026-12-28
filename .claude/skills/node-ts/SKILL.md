---
name: node-ts
description: How to build and self-review Node.js + TypeScript backends with any framework (Express, Fastify, NestJS) and any database (PostgreSQL, MySQL, SQLite, MongoDB, DynamoDB; via Prisma, Drizzle, TypeORM, Knex, Sequelize, Mongoose or raw drivers). Principles, working method, folder structure, layer/API/validation/error/security/data rules and a pre-PR checklist. Use whenever you add or change an endpoint, route, middleware, validator, controller, service, repository, model, migration, worker or error type, and again before finishing a task, self-reviewing a diff, or opening a PR — even if the user doesn't mention "conventions" or "review".
---

# Node + TypeScript backend: how we build

You're joining a team that will read, change and debug your code long after you've moved on. Write for
that reader. A reviewer must be able to trust three things in every backend PR: **bad input can't get in,
one user can't touch another user's data, and failures come back in one predictable shape.**
When you meet a case the rules don't cover, the principles decide.

## 1. Principles

1. **Simple.** The most boring solution that works. No abstraction until a second real use needs it.
2. **Minimal.** Change only what the task needs. A reviewer should see the task in the diff, nothing else.
3. **Clear.** Someone new can read a file top to bottom and know what it does without asking you.
4. **Structured to scale.** Everything has one obvious home, so the 50th module looks like the 1st.
5. **Testable.** Every function does one job, takes inputs and returns outputs, so it can be tested alone.

When they conflict: **correct and secure > consistent with the repo > simple > this skill.**
Project guidelines (`CLAUDE.md`, `.claude/*.md`, `CONTRIBUTING.md`) override this skill.

## 2. How to work

1. **Understand.** Restate the task in one sentence. Check `package.json` (module system, framework,
   validator, data layer, test runner) and read one existing module end to end. Match what you find:
   ESM or CommonJS, never both; on Express 4 every async route goes through `asyncHandler` (Express 5
   forwards async errors itself); never add a second library for a job one already does.
2. **Design the endpoint on paper first:** method + path, request shape, response shape, status codes,
   tables/collections touched, and whether the writes need a transaction.
3. **Build the smallest slice** that works end to end (route → validator → controller → service →
   repository), then add the next piece.
4. **Verify.** Type-check, lint and tests pass; hit the endpoint for the happy path and each failure code.
5. **Self-review** the diff against **Before you finish** as if someone else wrote it.

**Ask** before: adding a dependency, changing shared code (error handler, auth, config, DB setup),
changing an existing API contract or schema, or when the requirement has two reasonable readings.
**Decide yourself** on everything else; mention non-obvious choices in the PR description.

**Scope:** apply these rules to the code you write or touch. Missing infrastructure you notice (rate
limiting, logging, health checks) goes in the PR description or a ticket. Don't add it to a feature PR.

## 3. Code style

- **One paradigm.** A function-based repo is functions everywhere: modules export plain functions.
  A class-based repo (NestJS) is classes everywhere. Never mix. The one exception in a function-based
  repo is **error types** (`class AppError extends Error`), because `instanceof` and stack traces need
  it. Keep them in `errors/` and data-only.
- **One function, one job.** If its name needs "and", split it. Past ~30 lines or 3 levels of nesting,
  extract a named helper.
- **Pure core, effects at the edges.** Business rules are plain functions over plain data; I/O (DB,
  HTTP, queues) sits in repositories and clients. Dependencies are imported, or passed in where a test
  needs to swap them.
- **Names say intent:** `createTask`, `findUserByEmail`, `assertTaskOwner`, `toPublicUser`.
- **No magic values.** Limits, messages, error codes and enums live in constants files.
- **Comments say why, never what.** Delete dead code; don't comment it out.
- TypeScript `strict`. No `any` without a comment saying why; prefer `unknown` and narrow.
- `async`/`await` everywhere; no callback-style code in new modules.
- One export style per kind of file (e.g. routers default, everything else named).

## 4. Folder structure

**New project**, use this feature-first layout (it mirrors a frontend's `features/<feature>/`):

```
app.ts                  Build the app: global middleware, routers, error handler (last).
index.ts                Connect DB, listen, graceful shutdown. Separate so tests import the app.
config/                 Env parsed and validated at startup (fail fast); DB and other clients.
constants/              App-wide constants: pagination defaults, limits, header names.
errors/                 AppError + typed subclasses and error codes.
middleware/             validate, requireAuth, errorHandler (+ rateLimit, requestId when needed).
utils/                  Logger, small pure helpers.
types/                  Ambient declarations (e.g. express.d.ts adding req.user).
routes/                 v1.ts mounts module routers under /api/v1; health.ts.
db/                     Migrations, seeds, central ORM schema (Prisma/Drizzle) when the ORM wants one.
modules/<feature>/
  <feature>.routes.ts       Path + method → middlewares → controller.
  <feature>.validator.ts    Request schemas + inferred input types.
  <feature>.controller.ts   Read req, call ONE service function, send status + body.
  <feature>.service.ts      Business rules, ownership checks, transactions.
  <feature>.repository.ts   Data access only.
  <feature>.model.ts        Per-feature model/entity, if the ORM works that way.
  <feature>.constants.ts    Feature limits, enum values, messages.
workers/                Queue consumers and scheduled jobs: their own process, never the API.
```

**Existing project with another layout:** follow it, and don't restructure it in a feature PR. But each
concern must still have exactly **one** home. If one is missing, create it where it fits the repo's pattern:

| Concern | One home | Never |
|---|---|---|
| Validation | A schema per endpoint, run by middleware before the handler | `if (!req.body.x)` in controllers |
| Errors | Typed errors + one error handler | `res.status(500)` scattered around |
| Data access | Repository functions | Queries in controllers or routes |
| Constants | Feature constants; app-wide `constants/` | Inline strings and numbers |
| Config | One validated env module | `process.env.X` read everywhere |
| Types | Inferred from schemas, else a types file | The same shape typed twice |

**Where does it go?** Used by one module → inside it. Used by two or more → move it up.
One file-naming rule per repo (`user.service.ts` or `users.service.ts`, not both). No empty placeholder files.

## 5. Layers

| Layer | Does | Never does |
|---|---|---|
| Route | Path + method → `validate`, `requireAuth` → controller | Logic |
| Validator | Shape: types, formats, required, allowed values, lengths | DB calls |
| Controller | Read `req`, call one service function, send the response | Queries, business rules |
| Service | Rules, ownership, transactions, throwing typed errors | Touch `req` / `res` |
| Repository | Queries; maps rows/documents to plain objects | Business rules, HTTP errors |

- Services take plain arguments and return plain data, so routes, workers, scripts and tests share them.
- Identity (`userId`, `role`, `tenantId`) comes only from the verified token (`req.user`).
- The service never knows which database it talks to.

## 6. API contract and validation

- REST, plural nouns, at most one level of nesting: `/api/v1/projects/:projectId/tasks`.
- `GET` read · `POST` create · `PATCH` partial update · `PUT` replace · `DELETE` remove.
- `200` · `201` created · `202` accepted for background work · `204` no body · `400` invalid input ·
  `401` not signed in · `403` not allowed · `404` not found · `409` conflict · `422` business rule failed
  (if the team uses it) · `429` rate limited · `500` unexpected only.
- **One error shape**, produced only by the error handler and validate middleware, with a stable `code`
  the frontend can switch on. Use the repo's shape if it has one; for a new project:
  `{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid input", "details": [{ "field", "message" }] } }`.
- List endpoints are paginated with a default and a **max** `limit` (e.g. 20 / 100); cursor pagination
  for large or fast-changing lists.
- `POST` that creates money- or order-related records accepts an `Idempotency-Key` header.
- Version with `/api/v1`; add `/api/v2` only for breaking changes, and only for the endpoints that changed.
- Responses go through a mapper (`toPublicUser`). Never return hashes, tokens or stack traces.
- Every route validates `body` / `params` / `query` with a schema that **rejects unknown keys**; the
  parsed result replaces the input. Derive input types from the schema (`z.infer`).
- Never write the request body straight to the DB; pick fields explicitly.
- Shape checks in the validator; checks that need data (exists, belongs to, not expired) in the service.

## 7. Errors and async

- Services throw typed errors (`throw new NotFoundError("Task")`); repeated ones become small factories.
- One error handler, registered last: known errors → status + safe message; unknown → log details,
  respond `500` with a generic message.
- Translate database errors by **meaning**, at the repository/service boundary: unique violation
  (Postgres `23505`, MySQL `ER_DUP_ENTRY`, Mongo `11000`, Prisma `P2002`) → `409`; missing record → `404`.
- Every promise is awaited or handled; independent awaits use `Promise.all` (`Promise.allSettled` when
  partial success is acceptable).
- No empty `catch`, no `catch (e) { console.log(e) }`. Re-throw what you don't handle.
- **No silent fallbacks.** Don't cover missing data that must exist with `||` / `??` "just in case"
  (`doc.items || []`, `total || 0`, `config.x || "default"` for a required setting): throw a typed error
  or fail at startup instead, so a bug surfaces rather than returning wrong data. Defaults are fine only
  for values that are genuinely optional (e.g. `limit` when the client omits it) and match their meaning.

## 8. Security

- Passwords: bcrypt/argon2; the hash is never selected except by the one query that verifies it.
- Auth: short-lived access token (~15 min) + rotating refresh token in an `httpOnly`, `Secure`,
  `SameSite` cookie, revocable (refresh-token store or denylist). Sign-in returns the same `401` for
  unknown account and wrong password.
- **Ownership in the query itself** (`WHERE id = $1 AND user_id = $2`, `{ _id, userId }`), not "fetch then
  check". Prefer `404` over `403` when existence itself is private.
- Parameterised queries only (allow-list any sort/column names from input); validate types before NoSQL
  filters (blocks `{ "$gt": "" }`).
- `helmet()`, CORS allow-list, body size limit (`express.json({ limit: "100kb" })`): in the app's setup,
  not per route. Rate-limit auth, OTP and other abuse-prone endpoints, Redis-backed so it holds across
  instances.
- Secrets only from env / secret manager (AWS Secrets Manager, SSM); every env var validated at startup,
  failing fast. Never commit `.env`, cookie jars, tokens or test credentials.
- User uploads go to S3 via presigned URLs, never the app server's disk.

## 9. Data (any database)

- Schema changes ship as committed migrations, reversible where possible; never edit a shared DB by hand.
- Mongoose schemas use `strict` mode.
- The DB enforces invariants: unique constraints, `NOT NULL`/required, foreign keys. Never
  find-then-insert to guarantee uniqueness; use the store's upsert.
- Index what you filter, join and sort on, including the owner column. Check hot queries with
  `EXPLAIN ANALYZE` / `.explain()`.
- Writes that must succeed together run in a transaction. Counters and stock use atomic conditional
  updates (`... WHERE stock > 0`, `$inc` with a filter), not read-modify-write.
- No N+1 queries: batch with `IN` / `$in`, joins or include/populate.
- One shared connection pool. Never load unbounded data: paginate, stream or batch.
- Read queries return plain objects with only the needed columns (`select`, Mongoose `.lean()`).
- Money in `numeric`/integer minor units, never floats; timestamps with time zone.

**Production topics:** before working on caching, queues or scheduled jobs, uploads or large exports,
logging / request IDs / health checks, deployment, shutdown or CI, read [production.md](production.md)
in this skill's folder. Always true: no `console.log` in committed code, and logs never contain
passwords, tokens or personal data.

## 10. Testing

**Test first when the behaviour is known; code first when you're still discovering the shape.**
Backend contracts are usually known up front, so most backend work can be test-first.

| Building | Order | The test checks |
|---|---|---|
| Pure business rule / helper | Test first | Input → output |
| Service | Test first | Rules and errors, using a fake repository |
| Endpoint | Test first (contract from the design step) | Status codes and response shape |
| Repository / query | Code, then integration test | Against a real test DB |
| Bug fix | Failing test first, always | It reproduces the bug, then passes |
| Spike / experiment | No test; delete it after | — |

- **Fast first (default, see `plan-feature`):** a first version needs new tests only for logic where a bug
  costs money or data (prices, totals, stock, auth, orders): happy path + one failure. Existing tests must
  still pass. The table above is for careful mode and for logic that needs it.
- Never edit a test just to make it pass. A test that changes needs its own reason.
- **Before writing or fixing tests, read [testing.md](testing.md)** in this skill's folder: setup, naming,
  examples per layer, and how to debug a failure.
- Design for it: business rules as pure functions get plain unit tests; services get unit tests with fake
  repositories passed in.
- Endpoints get integration tests (Supertest or the framework's injector) against a real test database,
  not a mocked ORM.
- Cover the unhappy paths: invalid input, unauthenticated, another user's resource, not found, duplicate.
- Every bug fix comes with a test that fails before the fix.

## Before you finish

Run `git diff <base-branch>` and read every line as the reviewer:

**Scope**
- [ ] Only what the task needed: no unrelated refactors, renames, formatting or line-ending changes.
- [ ] No `console.log`, debug code, unused imports, dead files, scratch files (cookie jars, curl output,
      plans), `.env` or secrets.

**Structure and style**
- [ ] Each new file is where section 4 (or the repo's layout) puts it; layers follow section 5.
- [ ] One paradigm; classes only for error types in a function-based repo.
- [ ] Every function does one job and has an intent-revealing name; no magic values.

**Safety**
- [ ] Every new route validates input (unknown keys rejected) and requires auth unless deliberately public.
- [ ] Identity only from `req.user`; queries scoped to the owner; no request body written straight to the DB.
- [ ] Errors are typed, DB errors translated, one error shape; no sensitive fields in responses or logs.
- [ ] No "just in case" `||` / `??` fallbacks on data that must exist; defaults only for optional values.
- [ ] Correct `400` / `401` / `403` / `404` / `409` codes.

**Data**
- [ ] Schema change → migration; invariants enforced by the DB; multi-writes atomic.
- [ ] New query patterns indexed; list endpoints have a max `limit`.

**Docs** (formats in `.claude/skills/DOCUMENTING.md`)
- [ ] Endpoint, request field, response shape or error code added or changed → `docs/backend/api/<resource>.md`
  and its README's endpoint/error tables updated in this change, from the code.
- [ ] New setting → `.env.example` and the README's run section.
- [ ] Stack, folder, DB or test setup changed → `docs/backend/README.md`.
- [ ] Docs are updated once per feature, at its end; journal entries only when the user asks.

**Proof**
- [ ] Type-check and lint pass; existing tests pass; new tests for money/data logic (fast first).
- [ ] Shortcuts taken are marked `// LATER:` and listed in `docs/later.md`.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
- 2026-12-01: Before installing a dependency, check what its install step does (large downloads, where it
  reads its config) and put that config in place first (why: a postinstall ignored a workspace's config and
  started a 700 MB download of the wrong binary).
- 2026-12-01: Test setup that starts an external process (database, browser, server) gets an explicit hook
  timeout; runner defaults (Vitest: 10s) are too short (why: starting an in-memory MongoDB exceeds 10s).
- 2026-12-01: Tests open and close resources through the app's own lifecycle functions (e.g. `connectDb`,
  `disconnectDb`), not the library directly (why: a direct `mongoose.disconnect()` skipped the app's closing
  flag and logged a false "connection lost").
- 2026-12-01: Docs change with the code: API changes update `docs/backend/api/`, real problems get a
  `docs/journal/` entry (why: the API contract and the lessons learned lived only in code and chat).
- 2026-12-06: Before writing a library's HTTP behaviour (status codes, headers) into a contract, check it
  against the installed version (why: a spec said GraphQL Yoga answers 400 for a bad query; it does only
  for `Accept: application/graphql-response+json`).
- 2026-12-06: If `instanceof` fails for a class that should match, check whether two copies of the module
  are loaded (`import.meta.resolve` from each side) before working around it (why: Vitest's `development`
  condition loaded a second `graphql` build and our errors were masked as unexpected).
- 2026-12-28: When a ticket lists tests, write them, even in a first version; "fast first" only decides when the
  ticket says nothing about tests (why: the skill said to skip tests that the tickets required).
