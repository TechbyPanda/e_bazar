# e_bazar roadmap

A multi-vendor marketplace: sellers list products, buyers shop from many sellers in one cart.

Each milestone is planned in detail (`docs/features/<milestone>.md`) only when it is next, after we agree
on its scope. Each ticket inside it is small (about 1–3 files) and ends with something you can run and check.

## Decisions (from the kickoff)

- Monorepo: npm workspaces + Turborepo. `apps/web` (Next.js App Router), `apps/api` (Express 5 + Zod),
  `packages/shared` (shared schemas and types).
- Database: MongoDB + Mongoose; local single-node replica set (`docker compose up -d --wait`) so
  transactions work for orders and stock later. Money in integer paise.
- Look: Clean Material theme, light only for now.
- Auth later: email + password, httpOnly cookie session, roles buyer / seller / admin.
- Tests: Vitest; CI: GitHub Actions.

## Milestones

Status: `done` · `next` · `planned` · `later`

| #   | Milestone                     | Goal: what you can check when it's done                                                    | Status  |
| --- | ----------------------------- | ------------------------------------------------------------------------------------------ | ------- |
| M1  | Repo skeleton                 | `npm install`, build, lint, type-check pass; MongoDB starts in Docker                      | done    |
| M2  | Web runs                      | `npm run dev` → `localhost:3000` shows a navbar and a banner (dummy content)               | done    |
| M3  | API runs                      | `npm run dev` → `GET localhost:4000/health` answers `{ "status": "ok" }`                   | done    |
| M4  | API error handling            | Unknown route → 404, broken JSON → 400, too large → 413, crash → 500, one error shape      | done    |
| M5  | API settings check            | API refuses to start with a clear message when a setting is missing                        | done    |
| M6  | Database connection           | API connects to MongoDB; `GET /ready` says whether the DB is reachable                     | done    |
| M7  | API tests setup               | `npm run test` runs API tests for `/health` and `/ready` (no Docker needed)                | done    |
| M8  | Products: list (simplest)     | Seeded products come from `GET /api/v1/products`; bad query → 400 with field details (Zod) | next    |
| M9  | Products on the web           | Home page lists products from the API (loading / error / empty states)                     | planned |
| M10 | Web tests setup               | `npm run test` runs one web component test                                                 | planned |
| M11 | Products: detail + pagination | Product page by id; list is paginated                                                      | planned |
| M12 | CI                            | Every push runs lint, type-check, tests and build on GitHub                                | planned |
| M13 | Auth                          | Sign up, sign in, sign out; protected pages                                                | later   |
| M14 | Seller onboarding             | A buyer can become a seller with a store profile                                           | later   |
| M15 | Seller product management     | Sellers create, edit and remove their own products (with images)                           | later   |
| M16 | Search and categories         | Buyers filter and search products                                                          | later   |
| M17 | Cart                          | Add items from several sellers to one cart                                                 | later   |
| M18 | Checkout and payments         | Place an order and pay (test mode)                                                         | later   |
| M19 | Orders                        | Orders split per seller; buyer order history; seller order management                      | later   |
| M20 | Reviews, admin, payouts       | Ratings, moderation, seller payouts                                                        | later   |

The design system (Clean Material tokens) grows with M2 and M9. A Claude setup milestone (`CLAUDE.md`,
hooks) is added once the API and web both run.

## History

- 2026-11-30 — Roadmap created from `docs/features/project-setup.md`, whose T1 (= M1) is done. Its T2–T9
  are replaced by the smaller milestones above.
