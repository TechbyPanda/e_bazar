# e_bazar roadmap

A multi-vendor marketplace: sellers list products, buyers shop from many sellers in one cart.

Each milestone is planned (`docs/features/<milestone>.md`) only when it is next, after we agree on its scope.
**Fast first:** launch features (list → detail → cart → checkout) come before infrastructure; each is built
as the simplest working version, and refinements go to [later.md](later.md). Tickets are vertical slices
(data → API → page) that you can click through.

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

| #   | Milestone                                  | Goal: what you can check when it's done                                                                           | Status  |
| --- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------- |
| M1  | Repo skeleton                              | `npm install`, build, lint, type-check pass; MongoDB starts in Docker                                             | done    |
| M2  | Web runs                                   | `npm run dev` → `localhost:3000` shows a navbar and a banner (dummy content)                                      | done    |
| M3  | API runs                                   | `npm run dev` → `GET localhost:4000/health` answers `{ "status": "ok" }`                                          | done    |
| M4  | API error handling                         | Unknown route → 404, broken JSON → 400, too large → 413, crash → 500, one error shape                             | done    |
| M5  | API settings check                         | API refuses to start with a clear message when a setting is missing                                               | done    |
| M6  | Database connection                        | API connects to MongoDB; `GET /ready` says whether the DB is reachable                                            | done    |
| M7  | API tests setup                            | `npm run test` runs API tests for `/health` and `/ready` (no Docker needed)                                       | done    |
| M8  | Products: list (simplest)                  | Seeded products come from `GET /api/v1/products`; bad query → 400 with field details (Zod)                        | done    |
| M9  | Products on the web                        | Home page lists products from the API (loading / error / empty states)                                            | done    |
| M10 | Web tests setup                            | `npm run test` runs one web component test                                                                        | done    |
| M11 | GraphQL: products query                    | `POST /graphql` answers a `products` query; the home page reads products through it                               | done    |
| M12 | Products: detail + pagination              | Product page by id; list is paginated                                                                             | done    |
| M13 | CI                                         | Every push runs format, lint, type-check, tests and build on GitHub; README shows the badge                       | done    |
| M14 | Cart, checkout and place order             | Add to cart; cart page; checkout with delivery details (cash on delivery); place order saves it and reduces stock | done    |
| M15 | Auth and roles                             | Sign up, sign in, sign out; customer and admin roles; replaces the demo buyer                                     | done    |
| M16 | Admin dashboard                            | One admin adds products and stock, manages orders, sees customers and sales                                       | done    |
| M17 | Sellers and their products                 | A buyer becomes a seller; sellers add, edit and remove their products (with images)                               | later   |
| M18 | Search and categories                      | Buyers search products (M18a, done) and filter them by category (later)                                           | later   |
| M19 | Orders per seller, reviews, admin, payouts | Seller order management, ratings, moderation, payouts                                                             | later   |
| M20 | Access and refresh tokens                  | 15-minute access token, refresh token stored hashed and replaced on every use                                     | done    |
| M21 | Invoices, worker and CSV export            | Invoice as PDF and by email through a Redis worker; admin exports orders as CSV                                   | done    |
| M22 | Stores, walk-ins, analytics role           | Staff sell to walk-in customers; orders split into online and store; sales dashboard                              | done    |
| M23 | Coupons and gift cards                     | One main and several extra coupons per order; gift cards for one user or anyone                                   | done    |
| M24 | Online payments                            | Demo gateway, Razorpay and Stripe in test mode, next to cash on delivery                                          | T1 done |
| M25 | Simpler code, more hooks                   | Toasts, sliding tab line, instant cart quantity; a readability review against official guides                     | done    |
| M26 | Security lab                               | Attack a local, separate practice app, fix each hole, then close the shop's real gaps                             | later   |
| M27 | Admin adds customers, resets passwords     | The admin makes a customer account and sets a new password for a customer, store or analyst                       | done    |
| M28 | Change your own password                   | On the profile page; signs out your other devices                                                                 | done    |

The design system (Clean Material tokens) grows with M2 and M9. A Claude setup milestone (`CLAUDE.md`,
hooks) is added once the API and web both run.

## History

- 2026-11-30 — Roadmap created from `docs/features/project-setup.md`, whose T1 (= M1) is done. Its T2–T9
  are replaced by the smaller milestones above.
- 2026-12-01 — Removed the finished specs (`project-setup.md`, `m2-web-runs.md` … `m7-api-tests.md`);
  read them with `git show 40a9968:docs/features/<file>`.
- 2026-12-01 — M8 done (`docs/features/m8-products-list.md`): seed script, `GET /api/v1/products` with `limit`
  validation, shared test DB helper, error-shape tests. M9 is next.
- 2026-12-02 — M9 done (`docs/features/m9-products-on-web.md`): home page lists products via a Server
  Component (no React Query, no CORS), card grid, loading / empty / error states, `API_URL` setting, product
  types in `@repo/shared`. M10 is next; its first test can be `formatPrice`.
- 2026-12-03 — M10 done (`docs/features/m10-web-tests.md`): Vitest in the web (`node` by default, jsdom per
  file), tests for `formatPrice`, `getProducts` (`fetch` stubbed) and `ProductCard` (Testing Library).
- 2026-12-03 — Added M11 GraphQL: products query (`docs/features/m11-graphql-products.md`), alongside REST;
  later milestones moved down by one (detail + pagination is now M12, CI M13 … payouts M21). Finished specs
  keep the old numbers. M11 is next.
- 2026-12-06 — M11 done (`docs/features/m11-graphql-products.md`): `POST /graphql` with GraphQL Yoga,
  `products(limit)` validated with the REST schema, masked errors, beginner guide `docs/backend/graphql.md`;
  the home page reads products through GraphQL with plain `fetch`. M12 is next.
- 2026-12-06 — M12 done (`docs/features/m12-products-detail-pagination.md`): REST and GraphQL paging
  (`page`, totals; `productPage`, `products` deprecated) and product detail (`GET /api/v1/products/:id`,
  `product(id)`); the home page pages 12 at a time with a numbered pager; `/products/<id>` with loading, error
  and not-found states (a soft 404, chosen over losing the loading state); seed of 30 products. M13 is next.
- 2026-12-10 — Switched to fast first (`plan-feature`): launch features before infrastructure, short specs,
  vertical-slice tickets built back to back, tests only for money/data logic, shortcuts in `docs/later.md`,
  new API work in GraphQL only. M13 closed with T3 (README CI docs) and the ESLint-TypeScript gap moved to
  `later.md`. Milestones regrouped by launch order: Cart (M14), Auth (M15), Checkout and orders (M16), then
  sellers, search, and the rest.
- 2026-12-10 — M14 done (`docs/features/m14-cart-checkout-orders.md`), the first fast-first feature: cart in
  MongoDB, checkout and place order over GraphQL, a seeded demo buyer in place of sign-in, Server Actions on
  the web. Former M16 (checkout and orders) merged into it; Auth is next and replaces the demo buyer.
- 2026-12-11 — M13 T3 done: README CI badge and section (`npm run verify`, steps to require CI on `main`).
- 2026-12-28 — Product search (M18a) done ahead of M15: the `/products` page and a search over every product
  (`?q=`, `productPage(search:)`). Categories stay in M18. Auth (M15) is still next.
- 2026-12-28 — Planned M15 (auth and roles) and a new M16 (admin dashboard, one admin). Many sellers stay in M17.
- 2026-12-28 — M15 done: sign up, sign in, sign out, own cart and orders, customer and admin roles; the demo buyer is
  gone. M16 (admin dashboard) is next.
- 2026-12-28 — M16 done: the admin dashboard (overview, products and stock, orders, customers).
- 2026-12-28 — Planned M20 (access and refresh tokens) and M21 (invoice PDF and email with a Redis worker, admin CSV
  export), both ahead of M17–M19.
- 2026-12-28 — Planned M22 (stores, walk-ins, analytics role), M23 (coupons, gift cards) and M24 (online payments). Build
  order: M20, M22, M23, M21, M24. Invoices and the CSV (M21) must show stores and discounts, and payments (M24) need M21's
  worker to release unpaid orders.
- 2026-12-28 — Planned M25 (simpler code and hooks) and M26 (security lab). They come last: M20, M22, M23, M21, M24, M25, M26.
- 2026-12-28 — M20 done: access and refresh tokens. M22 (stores, walk-ins, analytics) is next.
- 2026-12-28 — M22 done: stores, walk-ins, order sources, sales reports and a demo shop. M23's T1 (one transaction per order) was
  built with it. M23 (coupons and gift cards) is next.
- 2026-12-29 — Planned M27 (the admin adds customers and resets passwords), built before M23.
- 2026-12-29 — M27 done: the admin adds customers and resets passwords. M23 (coupons and gift cards) is next.
- 2026-12-29 — Planned M28 (change your own password), built before M23.
- 2026-12-29 — M28 done: change your own password. M23 (coupons and gift cards) is next.
- 2026-12-29 — M23 done: coupons and gift cards. M21 (invoices, worker, CSV export) is next.
- 2026-12-29 — M21 done: invoice as PDF and by email, background worker, CSV export. M24 (online payments) is next.
- 2026-12-29 — M24 T1 done: online payments with the demo gateway. T2 (Razorpay) needs the user's test keys, T3 (Stripe) an invitation.
- 2026-12-29 — M25 done: toasts, more hooks and the code review. M26 (security lab) is next.
