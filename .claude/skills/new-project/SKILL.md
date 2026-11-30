---
name: new-project
description: Start a new web project the right way from day one: asks the key setup questions, then plans (with plan-feature) and builds a scaffold with feature-first structure, validated env, typed errors, API client, design tokens from a chosen theme, lint, type-check, Vitest unit + integration tests, CI, .env.example, CLAUDE.md and Claude hooks. Use when the user says "new project", "start a project", "scaffold", "bootstrap", or "set up a repo" for a Node/React/Next.js/TypeScript app.
---

# New project: production-ready from the first commit

Everything that is painful to retrofit (tests, CI, error shape, env validation, design tokens, folder
structure) is cheap on day one. This skill sets it all up, small and working, before any feature exists.
The coding rules come from `node-ts` and `react-ts`; this skill decides the setup and the order.

## 1. Ask (one round, defaults included)
Use the question tool. Skip anything the user already said.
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

## 2. Plan
Write `docs/features/project-setup.md` with the `plan-feature` template: decisions from step 1, out of scope
(features), and the tickets below adapted to the answers. Stop for the user's approval.

## 3. Setup tickets (in this order; each one leaves the repo green)

**T1 — Repo skeleton.** Workspace layout, root scripts (`dev`, `build`, `lint`, `check-types`, `test`),
Turborepo tasks, shared `tsconfig` (strict) and ESLint config packages, Prettier, `.gitignore` (env files,
build output, coverage), `.nvmrc` / `engines`, lockfile, README with how to run.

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
base components use tokens only; `docs/design.md` records the theme and component variants.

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
- Pin exact dependency versions, preferring releases at least two weeks old; commit the lockfile.
- Every ticket ends with `lint`, `check-types`, `test` and `build` passing, and a commit.
- Nothing secret in the repo: `.env` ignored from the first commit, `.env.example` for names only.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
