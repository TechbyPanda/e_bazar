# Project setup — e_bazar marketplace

Status: superseded by docs/roadmap.md (T1 = M1 done; T2–T9 replaced by smaller milestones)
Requested: 2026-11-30 · "i want to create an e commerce application"

## Goal

e_bazar is a **multi-vendor marketplace**: sellers list products, buyers browse, add items from any
seller to one cart, and check out. This spec sets up the production-ready foundation (repo, API, web,
design system, tests, auth, CI) with **no shop features yet**. Features come later, each with its own spec.

## Acceptance criteria

- [ ] `npm install` then `npm run dev` starts the API on :4000 and the web app on :3000 (with local MongoDB from `docker compose up -d`)
- [ ] `npm run lint`, `npm run check-types`, `npm run test`, `npm run build` all pass from the root
- [ ] API refuses to start with a clear message when a required env variable is missing or invalid
- [ ] `GET /health` → 200; `GET /ready` → 200 when MongoDB is connected, 503 when not
- [ ] Unknown route → 404 `{ error: { code: "NOT_FOUND", message, details } }`; invalid body → 400 `VALIDATION_ERROR` with field details
- [ ] Web app home page renders with Clean Material tokens and calls `/health` through the typed API client
- [ ] A user can sign up, sign in and sign out; protected pages redirect to sign-in and back after login
- [ ] GitHub Actions runs lint, type-check, tests and build on every push and PR
- [ ] No secrets committed: `.env*` ignored, `.env.example` lists names only

## API contract

- `GET /health` → `200 { status: "ok" }`
- `GET /ready` → `200 { status: "ready" }` | `503 { error: { code: "NOT_READY", ... } }`
- All feature routes under `/api/v1`. Error shape everywhere: `{ error: { code, message, details } }`
- Auth endpoints (T7a–T7c): `POST /api/v1/auth/signup`, `POST /api/v1/auth/signin`,
  `POST /api/v1/auth/signout`, `GET /api/v1/auth/me` — contract detailed in `docs/features/auth.md` (planned at T7)

## Screens

- **Home (placeholder):** header with "e_bazar" logo + Sign in / account menu, hero text, API status line
  (loading / ok / error). Real storefront comes with the catalogue feature.
- **Sign up / Sign in / account:** detailed in `docs/features/auth.md`.

## Data changes

- MongoDB connection module (Mongoose). Local MongoDB runs as a **single-node replica set** in
  `docker-compose.yml` so multi-document transactions (orders + stock) work later.
- `users` collection added by auth: `email` (unique index), `passwordHash`, `name`, `role` (`buyer` | `seller` | `admin`), timestamps.
- `sessions` collection (or signed cookie, decided in auth spec) with TTL index.

## Edge cases

- MongoDB down at startup → API starts, `/ready` returns 503, logs the error; requests needing DB return 503
- `SIGTERM` → stop accepting connections, finish in-flight requests, close Mongo, exit within 10s
- JSON body over 100kb → 413 in the standard error shape

## Out of scope (each gets its own spec later via plan-feature)

- Seller onboarding / seller dashboard, product catalogue & search, product images/uploads
- Cart, checkout, payments (Razorpay/Stripe), orders split per seller, payouts/commission
- Reviews, wishlist, notifications/emails, admin moderation
- Dark mode, Dockerfile / production deployment, i18n

## Decisions

- **Monorepo:** npm workspaces + Turborepo (already in repo). `apps/api` (new), `apps/web` (kept, rebuilt),
  `apps/docs` (starter — **removed**), `packages/typescript-config`, `packages/eslint-config` (kept),
  `packages/ui` (starter — removed; UI lives in `apps/web/components/ui` until a second app needs it),
  `packages/shared` (new: Zod schemas + types shared by API and web, e.g. auth request bodies).
- **API:** Express 5 + Zod, pino logger, helmet, CORS allow-list with credentials.
- **DB:** MongoDB + Mongoose (your choice). Because orders/stock need consistency, money is stored as
  integer minor units (paise) and order placement will use transactions — hence the replica set.
- **Web:** Next.js 16 App Router + React Query, CSS Modules with CSS-variable tokens.
- **Theme:** Clean Material, **light only** for now (tokens structured so a dark set can be added). Brand
  primary `#1a73e8` unless you give a brand colour.
- **Auth:** email + password, bcrypt/argon2 hash, httpOnly secure cookie session, roles buyer/seller/admin
  from day one (seller features come later; everyone signs up as buyer, "become a seller" is a later feature).
- **Tests:** Vitest everywhere; API integration tests with Supertest + `mongodb-memory-server` (replica set mode);
  web tests with Testing Library + MSW.
- **Node:** 24 (`.nvmrc`), matches `engines`. TypeScript 7.0.2 is already pinned — keep it unless a tool
  (ESLint typescript-eslint, Next typegen) fails with it, then pin 5.x and note it in CLAUDE.md.
- **CI:** GitHub Actions. Deploy target unknown → no Dockerfile yet.

## Open questions

- Brand colour other than Google blue? (default: `#1a73e8`)
- Currency: INR only? (default: INR, amounts in paise)

## Tickets

### T1 — Repo skeleton

- **Status:** done
- **Skill:** node-ts
- **Read:** —
- **Depends on:** —
- **Goal:** Clean workspace layout with root scripts and shared config, ready for the apps.
- **Where:** root `package.json`, `turbo.json`, `.gitignore`, `.nvmrc`, `.prettierrc`, `docker-compose.yml`,
  `README.md`; delete `apps/docs`, `packages/ui`; create `packages/shared` (empty index + tsconfig);
  update `packages/typescript-config` (strict base + node + nextjs).
- **Follow:** existing `packages/typescript-config`, `packages/eslint-config`.
- **Constraints:** root scripts `dev`, `build`, `lint`, `check-types`, `test`, `format`; Turbo `test` task;
  exact dependency versions; `.env*` ignored except `.env.example`.
- **Out of scope:** any app code.
- **Done when:**
  - [x] `npm install` clean, lockfile committed, `apps/web` still builds without `@repo/ui`
  - [x] `docker compose up -d` gives a replica-set MongoDB on :27017
  - [x] Type-check, lint and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — API foundation

- **Status:** todo
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T1
- **Goal:** `apps/api` boots with validated env, error handling, logging, health checks and Mongo connection.
- **Where:** `apps/api/**` (`src/app.ts`, `src/server.ts`, `src/config/env.ts`, `src/lib/errors.ts`,
  `src/lib/logger.ts`, `src/lib/db.ts`, `src/middleware/{validate,errorHandler,notFound,requestId}.ts`,
  `src/routes/{health,v1}.ts`), `apps/api/.env.example`.
- **Follow:** node-ts skill structure.
- **Constraints:** standard error shape; body limit 100kb; graceful shutdown; CORS origin from env.
- **Out of scope:** auth, any business module.
- **Done when:**
  - [ ] Health/ready/404/413 behaviour from the acceptance criteria works
  - [ ] Missing env var → process exits with a readable list of problems
  - [ ] Type-check, lint and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — API tests

- **Status:** todo
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T2
- **Goal:** Vitest unit + integration setup with one example test per layer to copy.
- **Where:** `apps/api/vitest.config.ts`, `apps/api/test/setup.ts`, `apps/api/src/**/*.test.ts`.
- **Follow:** node-ts/testing.md.
- **Constraints:** `mongodb-memory-server` replica set; no shared state between tests.
- **Out of scope:** new behaviour.
- **Done when:**
  - [ ] Tests: validate middleware (unit), `/health` + `/ready` (integration), 404 shape, 400 validation shape
  - [ ] `npm run test` passes from root
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T4 — Web foundation

- **Status:** todo
- **Skill:** react-ts
- **Read:** —
- **Depends on:** T2
- **Goal:** `apps/web` restructured with typed API client, React Query and base UI components.
- **Where:** `apps/web/app/**`, `apps/web/features/`, `apps/web/components/ui/{Button,FormField,FeedbackMessage}`,
  `apps/web/constants/{api,routes,queryKeys}.ts`, `apps/web/lib/apiClient.ts`, `apps/web/providers/QueryProvider.tsx`,
  `apps/web/.env.example`.
- **Follow:** react-ts skill structure.
- **Constraints:** apiClient sends credentials, 10s timeout, maps every failure to `ApiError`.
- **Out of scope:** styling beyond structure (T5), auth screens.
- **Done when:**
  - [ ] Home page shows API status (loading / ok / error)
  - [ ] Type-check, lint and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T5 — Design system (Clean Material)

- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/themes.md
- **Depends on:** T4
- **Goal:** Clean Material tokens as CSS variables; base components use tokens only.
- **Where:** `apps/web/app/globals.css`, `apps/web/app/layout.tsx` (fonts via `next/font`),
  `apps/web/components/ui/**/*.module.css`, `docs/frontend/design.md`.
- **Follow:** react-ts/themes.md Clean Material block.
- **Constraints:** 4.5:1 contrast, visible focus, works at 360px; light only.
- **Out of scope:** new components, dark mode.
- **Done when:**
  - [ ] Home page matches the theme, checked in the browser
  - [ ] Type-check, lint and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T6 — Web tests

- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** T5
- **Goal:** Vitest + jsdom + Testing Library + MSW with one example test each.
- **Where:** `apps/web/vitest.config.ts`, `apps/web/test/{setup.ts,msw.ts}`, `*.test.ts(x)` next to the code.
- **Follow:** react-ts/testing.md.
- **Constraints:** `@/` alias works in tests.
- **Out of scope:** new behaviour.
- **Done when:**
  - [ ] Tests: apiClient error mapping (pure), Button (component), health query hook (hook, MSW incl. error case)
  - [ ] `npm run test` passes from root
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T7 — Auth (planned separately)

- **Status:** todo
- **Skill:** plan-feature → node-ts / react-ts
- **Read:** —
- **Depends on:** T3, T6
- **Goal:** Write `docs/features/auth.md` (sign-up, sign-in, sign-out, `/me`, `requireAuth`, `requireRole`,
  protected routes with safe `next` redirect) and build it ticket by ticket.
- **Done when:** that spec is `done`.

### T8 — CI

- **Status:** todo
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T6
- **Goal:** GitHub Actions on push and PR: `npm ci`, lint, check-types, test, build; npm cache.
- **Where:** `.github/workflows/ci.yml`.
- **Done when:**
  - [ ] Workflow passes on a pushed branch
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T9 — Claude setup

- **Status:** todo
- **Skill:** node-ts
- **Read:** —
- **Depends on:** T8
- **Goal:** `CLAUDE.md` (layout, commands, env names, rules, gotchas, <40 lines) and `.claude/settings.json`
  Stop hook running lint/type-check/tests for changed apps; `.env` guard hook.
- **Where:** `CLAUDE.md`, `.claude/settings.json`, `.claude/hooks/check-changed-apps.mjs`.
- **Done when:**
  - [ ] Hook runs and passes on a clean tree
- **Stop:** summarise the diff, mark this ticket done, and wait.

## Feature roadmap (after setup, each its own spec)

1. Auth (T7) → 2. Seller onboarding + store profile → 3. Product catalogue (seller CRUD, images) →
2. Storefront browse + search → 5. Cart → 6. Checkout + payments → 7. Orders split per seller →
3. Seller order management → 9. Reviews → 10. Admin moderation + payouts

## Changelog

- 2026-11-30 — Draft created.
- 2026-11-30 — T1 done. Also removed `packages/eslint-config/react-internal.js` and
  `typescript-config/react-library.json` (only used by the deleted `packages/ui`); replaced the starter
  home page with a placeholder; added `node.json` / `library.json` tsconfig bases; ran Prettier over the repo once.
