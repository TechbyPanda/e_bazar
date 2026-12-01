---
name: new-project
description: Start a new web project the right way from day one: asks the key setup questions, then plans (with plan-feature) and builds a scaffold with feature-first structure, validated env, typed errors, API client, design tokens from a chosen theme, lint, type-check, Vitest unit + integration tests, CI, .env.example, CLAUDE.md and Claude hooks. Use when the user says "new project", "start a project", "scaffold", "bootstrap", or "set up a repo" for a Node/React/Next.js/TypeScript app.
---

# New project: production-ready from the first commit

Everything that is painful to retrofit (tests, CI, error shape, env validation, design tokens, folder
structure) is cheap on day one. This skill sets it all up, small and working, before any feature exists.
The coding rules come from `node-ts` and `react-ts`; this skill decides the setup and the order.

## 1. Ask (product first, then setup; defaults included)
Use the question tool. Skip anything the user already said.

**If the request is only a few words** ("an e-commerce app"), first talk through the product, before any
tech question: who the users are (roles), the 3–5 main things each does, and what is in the first version
versus later. Agree on that, then ask the setup questions below.

1. **What is it?** One sentence: users and the main thing they do. (Drives the theme recommendation.)
2. **Shape:** API + web app in a monorepo (default: npm workspaces + Turborepo, `apps/api`, `apps/web`,
   `packages/*`), API only, or web only?
3. **Stack:** default Express 5 + Zod (API), Next.js App Router + React Query (web), TypeScript strict,
   Node Active LTS. Any must-use alternatives (Fastify, NestJS, Vite SPA)?
4. **Database:** PostgreSQL (default ORM: Prisma or Drizzle, ask which) or MongoDB (Mongoose)?
5. **Auth from day one?** Default: email + password, httpOnly cookie session, protected routes.
6. **Look:** a theme from `react-ts/themes.md` (recommend 2–3 from its quick picker), brand colour,
   dark mode yes/no.
7. **Hosting / CI:** default GitHub + GitHub Actions; deploy target if known (decides Dockerfile, env setup).

## 2. Plan in two levels
A whole product is too big for one plan: nobody can review it, and guesses pile up. Plan the big picture
once, then plan each piece in detail only when it is next, with the user.

1. **Roadmap** (`docs/roadmap.md`): the decisions from step 1, then the whole product as ordered
   milestones, one line each (goal + status), no tickets. Setup steps are milestones too (repo skeleton,
   API foundation, API tests, ...), followed by the product features (auth, catalogue, cart, ...).
   Stop for the user's approval.
2. **One milestone at a time:** when a milestone is next, plan only that one with `plan-feature` in
   `docs/features/<milestone>.md`. Discuss its scope, decisions and screens with the user first, then
   split it into tickets.
3. **Small tickets:** each touches about 1–3 files and delivers one behaviour the user can see or run.
   After each ticket the user checks it works; then move on or adjust the plan.

- **See it running first:** the first milestones make each app run and show something the user can
  check (web: a page with a navbar and banner; API: `GET /health`). Infrastructure (error handling, DB,
  tests, design tokens, CI) then arrives one small milestone at a time, before the features that need it.
- Before planning each milestone, ask the user which one is next and settle its open questions with them.
- Never plan more than the next milestone in detail.
- A ticket that can't be reviewed in one short look is split.
- A milestone needing more than ~6 tickets is split into sub-milestones on the roadmap.
- Update the roadmap's status line when a milestone finishes.

## 3. Setup milestones (in this order; each one leaves the repo green)
Each heading below is one roadmap milestone, planned in detail (step 2.2) only when it is next.

**T1 — Repo skeleton.** Workspace layout, root scripts (`dev`, `build`, `lint`, `check-types`, `test`),
Turborepo tasks, shared `tsconfig` (strict) and ESLint config packages, Prettier, `.gitignore` (env files,
build output, coverage), `.nvmrc` / `engines`, lockfile, README (what and why, how to run), and
the `docs/` folders with their index READMEs: `backend/`, `backend/api/`, `frontend/`, `journal/`
(layout and formats in `.claude/skills/DOCUMENTING.md`).

**T2 — API foundation** (`node-ts`). `app.ts` / `server.ts` split; env module validated with Zod at
startup (fail fast); `AppError` + typed subclasses; one error handler with the standard error shape
`{ error: { code, message, details } }`; `validate(schema, source)` middleware with strict schemas;
`helmet`, CORS allow-list with credentials, JSON body limit; structured logger (pino) with request IDs;
`GET /health` and `GET /ready`; graceful `SIGTERM` shutdown; `/api/v1` router; DB connection + first
migration (SQL) or connection module (Mongo). `.env.example` listing every variable (names only).

**T3 — API tests** (`node-ts`, read its `testing.md`). Vitest unit config; Supertest integration tests
against a real test database (Testcontainers, a test schema, or `mongodb-memory-server`); one test per
layer as the example to copy (validator, service with mocked repository, `/health` endpoint, error shape
for an unknown route and for invalid input).

**T4 — Web foundation** (`react-ts`). `app/` routing only; `features/`, `components/ui/`, `constants/`
(`api.ts`, `routes.ts`, `queryKeys.ts`), `lib/apiClient.ts` (credentials, timeout, maps every failure to
one typed `ApiError`), React Query provider; base UI components: Button, FormField, FeedbackMessage
(loading / error / empty).

**T5 — Design system** (`react-ts`, read `ui.md` + `themes.md`). Tokens from the chosen theme as CSS
variables (colours, spacing scale, radius, shadow, fonts, dark set if chosen); fonts via `next/font`;
base components use tokens only; `docs/frontend/design.md` records the theme and component variants.

**T6 — Web tests** (`react-ts`, read its `testing.md`). Vitest with the `@/` alias, jsdom for component
tests, Testing Library + user-event, MSW for network; one example test each: pure function, component,
hook.

**T7 — Auth** (if chosen). Sign-up, sign-in, sign-out, `requireAuth`, protected routes (proxy redirect +
API 401 handling + safe `next` return), as separate tickets planned with `plan-feature`.

**T8 — CI.** GitHub Actions on every push and PR: install with the lockfile, lint, type-check, unit +
integration tests (with a database service), build. Cache dependencies. Block merging on failure.

**T9 — Claude setup.** Project `CLAUDE.md` (layout, commands, env variable names, rules, gotchas, under ~40
lines); `.claude/settings.json` Stop hook running lint, type-check and tests for changed apps (adapt
`check-changed-apps.mjs` paths); the `.env` guard hook if not already in user settings.

## 4. Rules
- Smallest working version of each piece: one example of each pattern, not a framework. Features come later
  through `plan-feature`.
- Docs in the same change as the code (`.claude/skills/DOCUMENTING.md`): the README and the
  `docs/` area folders (backend, API, frontend, journal).
- Pin exact dependency versions, preferring releases at least two weeks old; commit the lockfile.
- Every ticket ends with `lint`, `check-types`, `test` and `build` passing, Prettier passing on the changed
  files, and a commit.
- Nothing secret in the repo: `.env` ignored from the first commit, `.env.example` for names only.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
- 2026-11-30: Plan in two levels (a roadmap, then one milestone at a time with the user) and keep tickets
  reviewable in one sitting (why: a one-line request became one big plan with no checkpoint to discuss each part).
