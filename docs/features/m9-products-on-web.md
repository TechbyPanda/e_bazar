# M9 — Products on the web

Status: done
Requested: 2026-12-02 · roadmap M9: "Home page lists products from the API (loading / error / empty states)"

## Goal

A shopper opening `localhost:3000` sees the newest products (image, name, price) under the banner, fetched
from `GET /api/v1/products`. While they load the shopper sees placeholders; if the API fails, a message
with "Try again"; if there are none, a friendly empty message. The banner always stays.

## Acceptance criteria

- [x] With the API running and seeded, `/` shows the 12 seeded products under the banner, newest first,
      in a grid
- [x] Each card shows a square image, the name (at most 2 lines, then `…`) and the price as `₹449.00`
      (from `pricePaise`, Indian grouping: `₹1,299.00`)
- [x] A product with `stock: 0` shows an `Out of stock` badge and a dimmed image; it is still listed
- [x] While the products load, the section shows 8 grey placeholder cards; the banner shows at once
- [x] API stopped (or answering 5xx) → the section shows `We couldn't load products.` and a `Try again`
      button; after starting the API, `Try again` loads the products without a full page reload
- [x] Empty product collection → `No products yet. Check back soon.`
- [x] The banner's `Start shopping` link scrolls to the products section (`#products`)
- [x] Grid: 4 columns on wide screens, 3 → 2 as the window narrows, 2 columns at 360px; no horizontal
      scroll
- [x] `npm run build` passes with the API stopped (the home page renders per request, never at build time)
- [x] The API URL comes from the `API_URL` setting (default `http://localhost:4000`), documented in
      `apps/web/.env.example` and the README

## API contract

No API change. The web calls the existing `GET /api/v1/products` (no query, default 20 items) from the
Next.js server; see [products.md](../backend/api/products.md). Any non-2xx status or a network error counts
as "couldn't load".

## Screens

### Screen: Home (`/`), products section

- **Purpose:** a shopper browsing; see what's on sale at a glance.
- **Primary action:** none yet (cards are not links until the product page in M11) · **Secondary:**
  `Try again` in the error state.
- **Data (priority order):** image (square, `alt` = product name) · name (2 lines max) · price
  (`₹1,299.00`) · `Out of stock` badge when `stock` is 0.
- **States:** loading: 8 grey placeholder cards in the same grid · empty: `No products yet. Check back
soon.` · error: `We couldn't load products.` + `[Try again]` · success: the grid.
- **Responsive:** 4 → 3 → 2 columns; 2 columns down to 360px; section padding shrinks like the banner's.
- **Wireframe:**
  ```
  ┌ Navbar ──────────────────────────────────────────────────┐
  ├ Banner (unchanged)                    [Start shopping]   ┤
  │                                                          │
  │ Latest products                         (id="products")  │
  │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
  │ │ image  │ │ image  │ │ image░ │ │ image  │              │
  │ │        │ │        │ │[Out of │ │        │              │
  │ │        │ │        │ │ stock] │ │        │              │
  │ │Name, 2 │ │Name    │ │Name    │ │Name    │              │
  │ │lines … │ │₹449.00 │ │₹1,299. │ │₹899.00 │              │
  │ │₹499.00 │ │        │ │00      │ │        │              │
  │ └────────┘ └────────┘ └────────┘ └────────┘              │
  │ … up to 20 cards                                         │
  └──────────────────────────────────────────────────────────┘
  Loading: same heading + 8 grey cards (image block, two grey bars)
  Empty:   heading + "No products yet. Check back soon."
  Error:   heading + "We couldn't load products." [Try again]
  ```

## Data changes

None. New shared types in `packages/shared` describe the JSON the API sends.

## Edge cases

- `next build` would prerender `/` and call the API at build time (failing in CI with no API): the page
  calls `await connection()` (from `next/server`) before fetching, so it renders per request.
- The API can take ~10 s to fail when MongoDB is down (see M8); the placeholders show meanwhile. Accepted.
- Long names: clamped to 2 lines so all cards in a row line up.
- Prices: `pricePaise` is an integer; format with `Intl.NumberFormat("en-IN", { style: "currency",
currency: "INR" })` on `pricePaise / 100`.
- Turborepo's strict env mode hides shell variables (journal 2026-11-30): `API_URL` goes in
  `turbo.json` → `dev.passThroughEnv`.
- Images come from `picsum.photos`; `next/image` needs that host in `images.remotePatterns`.
- In production the error message from a Server Component is generic; the fallback shows our own text
  and never `error.message`.

## Out of scope

- Product page, clickable cards, pagination / "load more" (M11)
- Web tests (M10 sets up Vitest for the web; this milestone's checks are manual in the browser)
- React Query, CORS on the API, any client-side fetching (later, when the cart needs it)
- Add to cart, wishlist, ratings, seller name (M17, M14, M20)
- Search, filters, sorting (M16)
- Dark mode
- Using the shared types inside the API (the API keeps its own `Product` type with a `Date`)

## Decisions

- **Fetching:** a Server Component fetches on the Next.js server; no CORS, no new library. Chosen
  2026-12-02. `docs/frontend/README.md`'s "React Query (M9)" note changes to "later, when client state
  needs it".
- **Card:** image, name, price; description waits for the product page. Chosen 2026-12-02.
- **Out of stock:** shown with a badge and dimmed image, not hidden. Chosen 2026-12-02.
- **Section-level states:** a `<Suspense>` around the product grid (not `app/loading.tsx`) and a
  `catchError` boundary from `next/error` (not `app/error.tsx`), so the banner stays visible in every
  state. `retry()` (this Next.js version's recovery prop) re-fetches.
- **Shared types:** `packages/shared/src/products.ts` exports `Product` (the JSON shape: `createdAt` is
  an ISO string) and `ProductListResponse` (`{ items: Product[] }`). Types only, no Zod: the web trusts
  its own API for now.
- **Setting:** server-only `API_URL` (no `NEXT_PUBLIC_`: the browser never calls the API), read in one
  place, `apps/web/config/env.ts`; default `http://localhost:4000`; an invalid URL stops the server with
  `Invalid web settings: API_URL must be a URL`.
- **Caching:** none: `fetch(..., { cache: "no-store" })`, so a re-seed shows up on reload.
- **Layout:** `features/products/` with `products.service.ts` (the only place that calls `fetch`),
  `components/ProductGrid`, `ProductCard`, `ProductGridSkeleton`, `ProductsError`; price formatting in
  `features/products/utils/formatPrice.ts` (pure, ready for M10 tests).
- **Heading:** `Latest products`, with `id="products"` on the section (the banner already links there).
- **Images:** `next/image` with `sizes` matching the grid columns; `images.remotePatterns` allows
  `https://picsum.photos/**` only.
- **New tokens** (by role, in `globals.css` and `design.md`): `--color-skeleton` for placeholders,
  `--color-badge-bg` / `--color-badge-text` for the stock badge.

## Open questions

- None.

## Tickets

### T1 — Shared product types and the `API_URL` setting

- **Status:** done
- **Skill:** react-ts
- **Read:** —
- **Depends on:** —
- **Goal:** the web can import `Product` / `ProductListResponse` from `@repo/shared` and read a validated
  `API_URL`.
- **Where:** `packages/shared/src/products.ts` (new), `packages/shared/src/index.ts` (re-export),
  `apps/web/config/env.ts` (new), `apps/web/.env.example` (new), `turbo.json` (`API_URL` in
  `dev.passThroughEnv`), `docs/frontend/README.md` (Settings, folders, React Query note), root `README.md`
  (web setting in the run section).
- **Follow:** `apps/api/src/config/env.ts` (the only reader of `process.env`; clear message, exit on a bad
  value) without Zod: `new URL()` check is enough for one setting.
- **Constraints:** field names and types exactly as the API's JSON in `docs/backend/api/products.md`
  (`createdAt: string`); `env.ts` exports `env.API_URL` without a trailing slash; nothing uses it yet.
- **Out of scope:** any fetch, component or page; the API's own types.
- **Done when:**
  - [x] `npm run build -w @repo/shared` emits `dist/products.d.ts`; `npm run check-types` passes
  - [x] `.env.example` lists `API_URL=http://localhost:4000` with a one-line comment
  - [x] Tests: none (web tests arrive in M10)
  - [x] Docs: `docs/frontend/README.md` Settings + React Query note; root `README.md` run section
  - [x] Type-check, lint and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — Home page lists product names (simplest)

- **Status:** done
- **Skill:** react-ts
- **Read:** —
- **Depends on:** T1
- **Goal:** `/` shows a plain, unstyled list of product names and raw prices under the banner, from the API.
- **Where:** `apps/web/features/products/products.service.ts` (new: `getProducts(): Promise<Product[]>`),
  `apps/web/features/products/components/ProductGrid/ProductGrid.tsx` (new, async Server Component, plain
  `<ul>`), `apps/web/app/page.tsx` (render `<ProductGrid />` after the banner inside
  `<section id="products">` with the `Latest products` heading).
- **Follow:** `features/home/components/HomeBanner/HomeBanner.tsx` (named export, section with
  `aria-labelledby`).
- **Constraints:** the service fetches `${env.API_URL}/api/v1/products` with `cache: "no-store"`, throws
  an `Error` on a non-2xx status, returns `items`; `ProductGrid` calls `await connection()` before
  `getProducts()`; no styling, no loading / error / empty handling yet.
- **Out of scope:** cards, images, price formatting (T3); loading, empty, error (T4, T5).
- **Done when:**
  - [x] `docker compose up -d`, `npm run seed -w api`, `npm run dev` → `localhost:3000` shows 12 names,
        newest first, under the banner; `Start shopping` jumps to them
  - [x] With the API stopped, `npm run build` passes (`/` shown as dynamic `ƒ` in the build output)
  - [x] Tests: none (M10)
  - [x] Docs: `docs/frontend/README.md` pages table (`/` now lists products)
  - [x] Type-check, lint and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — Product cards in a responsive grid

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T2
- **Goal:** the plain list becomes the card grid from the wireframe: image, name, `₹` price, out-of-stock
  badge.
- **Where:** `apps/web/features/products/utils/formatPrice.ts` (new),
  `apps/web/features/products/components/ProductCard/ProductCard.tsx` + `.module.css` (new),
  `ProductGrid/ProductGrid.tsx` + `ProductGrid.module.css` (new), `apps/web/next.config.js`
  (`images.remotePatterns`), `apps/web/app/globals.css` + `docs/frontend/design.md` (badge tokens).
- **Follow:** `HomeBanner.module.css` (tokens only, `@media (max-width: 40rem)` breakpoint style).
- **Constraints:** card is an `<article>` in an `<li>`, not a link (M11); `next/image` square with
  `alt={name}` and `sizes` for 4/3/2 columns; name clamped to 2 lines; price via `formatPrice(pricePaise)`
  (`en-IN`, `INR`); `stock === 0` → `Out of stock` badge over the image and the image dimmed; grid
  `repeat(auto-fill, minmax(…))` or explicit breakpoints giving 4 → 3 → 2 columns, 2 at 360px.
- **Out of scope:** skeleton, empty and error states; hover effects beyond a subtle shadow.
- **Done when:**
  - [x] Matches the wireframe; prices like `₹449.00` and `₹1,299.00`; the seeded out-of-stock product
        (Jute doormat) shows the badge
  - [x] Browser at 1280px → 4 columns; 360px → 2 columns, no horizontal scroll
  - [x] No `next/image` host errors in the dev console
  - [x] Tests: none (M10 adds a `formatPrice` test)
  - [x] Docs: `docs/frontend/design.md` (new tokens; ProductCard listed under component variants)
  - [x] Type-check, lint and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T4 — Loading placeholders and empty state

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T3
- **Goal:** the banner shows at once while 8 placeholder cards stand in for the products; no products →
  the empty message.
- **Where:** `apps/web/features/products/components/ProductGridSkeleton/ProductGridSkeleton.tsx` +
  `.module.css` (new), `apps/web/app/page.tsx` (`<Suspense fallback={<ProductGridSkeleton />}>`),
  `ProductGrid.tsx` (empty message), `apps/web/app/globals.css` + `docs/frontend/design.md`
  (`--color-skeleton`).
- **Follow:** `ProductGrid.module.css` (reuse the same grid so nothing jumps when products arrive).
- **Constraints:** skeleton is `aria-hidden`, with a visually hidden `Loading products…` for screen
  readers; a gentle pulse that stops under `prefers-reduced-motion` (already global); empty text exactly
  `No products yet. Check back soon.`
- **Out of scope:** error handling (T5).
- **Done when:**
  - [x] Placeholders visible while loading (check with the browser's network throttling, or stop MongoDB
        with the API running: the ~10 s wait shows them)
  - [x] Empty: `docker compose exec mongo mongosh e_bazar --quiet --eval "db.products.deleteMany({})"`,
        reload → the empty message; `npm run seed -w api` restores the products
  - [x] Tests: none (M10)
  - [x] Docs: `docs/frontend/design.md` (`--color-skeleton`)
  - [x] Type-check, lint and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T5 — Error state with Try again, README check

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T4
- **Goal:** when the API can't be reached, the products section says so and `Try again` recovers without
  a full reload; the milestone's docs are accurate.
- **Where:** `apps/web/features/products/components/ProductsError/ProductsError.tsx` + `.module.css`
  (new: `'use client'`, `catchError` from `next/error`), `apps/web/app/page.tsx` (wrap the `Suspense` in
  it), root `README.md`, `docs/frontend/README.md`, `docs/roadmap.md`.
- **Follow:** `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/catchError.md` (the
  `retry` form); `HomeBanner.module.css` `.cta` for the button look.
- **Constraints:** text `We couldn't load products.` (never `error.message`); `Try again` is a real
  `<button>` calling `retry()`; the fallback has `role="alert"`; the banner stays visible.
- **Out of scope:** retry with backoff, logging to a service, a global error page.
- **Done when:**
  - [x] API stopped → `/` shows the banner and the error message; start the API, click `Try again` →
        products appear without a full reload
  - [x] `Try again` reachable with Tab and works with Enter
  - [x] Root `README.md` still accurate (`API_URL`, seed, run steps); M9 `done` and M10 `next` in the
        roadmap
  - [x] Tests: none (M10)
  - [x] Docs: `docs/frontend/README.md` (products section states)
  - [x] Type-check, lint and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket and M9 done, and wait.

## Changelog

- 2026-12-02 — Draft created.
- 2026-12-02 — Approved.
- 2026-12-02 — T1 done: `Product` / `ProductListResponse` in `@repo/shared`, `apps/web/config/env.ts`
  (`env.API_URL`), `apps/web/.env.example`, `API_URL` in `turbo.json`. Also `apps/web/.gitignore` gets
  `!.env.example` (its `.env*` rule hid the file from git; not in Where). A bad `API_URL` throws
  `Invalid web settings: API_URL must be a URL` when the server first loads the setting (Next.js has no
  startup hook in Where); the web setting is documented under README **Settings**, not the run section.
- 2026-12-02 — T2 done: `getProducts()` service, plain `ProductGrid`, products section on `/`. The build
  check ran with the API up: the route table shows `/` as dynamic (`ƒ`), so the build never calls it.
- 2026-12-02 — T3 done: `formatPrice`, `ProductCard`, grid CSS (2 → 3 at 40rem → 4 at 64rem, mobile first),
  `images.remotePatterns` for `picsum.photos`, badge tokens. Spec change (not in Where): new
  `features/products/components/ProductsSection` holds the section, its `Latest products` heading and
  padding (`app/` stays routing only); `page.tsx` renders `<ProductsSection><ProductGrid /></ProductsSection>`.
  T4's `Suspense` and T5's error boundary go inside `ProductsSection`, under the heading.
- 2026-12-02 — T4 done: `ProductGridSkeleton` (reuses `ProductGrid.module.css`'s grid; its own visually hidden
  class, the only use so far), `<Suspense>` inside `ProductsSection`, empty message (plus an `.empty` class in
  `ProductGrid.module.css`), `--color-skeleton`. Loading checked by the streamed HTML order (placeholder
  before the cards); empty checked with `deleteMany` + re-seed.
- 2026-12-02 — T5 done: `ProductsError` (`catchError` with `retry()`) around the `Suspense`. Checked in headless
  Chrome against a production build on port 3001 pointed at a stopped API on 4001: error shown with the
  banner; after starting the API, Tab reaches `Try again` and Enter loads the 12 products with no page
  reload. Root README gains a web check line; M9 done, M10 next.
