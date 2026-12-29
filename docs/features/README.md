# Features: what's built

The log of every shipped milestone: what it does, the decisions behind the code, and what was left for
later. Read this first in a new session. Status per milestone: [roadmap.md](../roadmap.md). Deferred work and
shortcuts: [later.md](../later.md). API details: [backend/api/](../backend/api/README.md).

**How this folder works:** the milestone in progress gets a spec, `docs/features/<milestone>.md`, written with
the `plan-feature` skill. When it ships, its outcomes and decisions are summarised here, its shortcuts go to
`later.md`, and the spec is deleted. Specs for M8–M13 can still be read with
`git show 6100cbc:docs/features/<file>` (e.g. `m12-products-detail-pagination.md`); M14's spec was never
committed, so this page is its only record. M15's: `git show 3bc0873:docs/features/m15-auth.md`; M16's: the same with `m16-admin-dashboard.md`. M22's: `git show 21f18d4:docs/features/m22-stores-and-staff.md`. M27's: `git show 025e4cb:docs/features/m27-admin-accounts.md`. M23's: `git show 3dd5b6f:docs/features/m23-discounts-and-gift-cards.md`. M21's: `git show 41ee07e:docs/features/m21-invoices-and-export.md`. M25's: `git show 5141f65:docs/features/m25-code-quality-and-hooks.md`.

## At a glance

| #     | Milestone                              | What a user can do or check                                                                                       |
| ----- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| M1–M7 | Foundations                            | Monorepo builds; API with health/ready, error shape, settings check, MongoDB, tests                               |
| M8    | Products list (REST)                   | `GET /api/v1/products` returns seeded products; bad query → 400 with field details                                |
| M9    | Products on the web                    | Home page grid with loading, empty and error states                                                               |
| M10   | Web tests                              | `npm run test` runs web unit and component tests too                                                              |
| M11   | GraphQL                                | `POST /graphql` with a products query; the web reads through it                                                   |
| M12   | Product detail + pagination            | `/?page=N` with a pager, `/products/<id>`; REST and GraphQL both                                                  |
| M13   | CI                                     | Every push runs format, lint, type-check, test, build on GitHub; `npm run verify`                                 |
| M14   | Cart, checkout, place order            | Add to cart, `/cart`, `/checkout` (cash on delivery), `/orders/<id>`; stock goes down                             |
| M18a  | Product search                         | `/products?q=` searches every product as you type; works without JavaScript                                       |
| M15   | Sign up, sign in, roles                | `/sign-up`, `/sign-in`, sign out; everyone has their own cart and orders; one admin made by a command             |
| M16   | Admin dashboard                        | `/admin`: numbers, products and stock, orders, customers; only for the admin                                      |
| M20   | Access and refresh tokens              | Signing in lasts while you keep visiting; a stolen, reused refresh token ends the sign-in                         |
| M21   | Invoices, worker, CSV export           | `Download invoice` on an order; the same PDF by email; `Export N orders (CSV)` for the admin                      |
| M22   | Stores, walk-ins, analytics            | Staff sell to walk-in customers; orders split into online and each store; `/analytics`; a demo shop from the seed |
| M23   | Coupons and gift cards                 | One main and three extra coupons per order, gift cards spent in parts, admin pages for both                       |
| M25   | Simpler code, more hooks               | Short messages (toasts), a sliding line under the admin tab, cart quantities that change at once; code review     |
| M27   | Admin adds customers, resets passwords | For people who can't sign up or forgot their password; sign-in details shown once, with copy                      |
| M28   | Change your own password               | `/profile/password`; signs out the other devices                                                                  |

## Project-wide decisions

- **Fast first** (since 2026-12-10): launch features before infrastructure; the simplest version that works end
  to end; shortcuts marked `// LATER:` in the code and listed in `later.md`; tests only where a bug costs
  money or data.
- **New API work is GraphQL only.** Products also have REST (M8, M12); whether to keep it is in `later.md`.
- **Money is integer paise** (`pricePaise: 44900` = ₹449.00), formatted on the web with `Intl.NumberFormat("en-IN")`.
- **One error vocabulary:** codes in `apps/api/src/errors/errorCodes.ts`. REST sends
  `{ error: { code, message, details } }`; GraphQL sends `errors[]` with the code in `extensions.code`.
  Unexpected errors always say `Something went wrong`; the real error is only logged.
- **The browser never calls the API.** Next.js Server Components fetch, and Server Actions run mutations, on
  the Next.js server (no CORS). Plain `fetch` to GraphQL through `apps/web/lib/graphql.ts`, no client
  library or codegen.
- **Backend layout:** one module per resource in `apps/api/src/modules/<name>/` with
  `<name>.{model,repository,service,validator,graphql,constants}.ts` (products also has routes/controller).
  Repositories return plain objects (`id` string, no `_id`/`__v`). Zod validators are shared by REST and GraphQL.
- **Frontend layout:** `apps/web/features/<name>/` (service, components, utils); one place reads settings
  (`config/env.ts`).

## M1–M7 — Foundations

Monorepo (npm workspaces + Turborepo, Node 24), Next.js web with navbar and banner, Express 5 API.
`GET /health` and `GET /ready` (MongoDB reachable). One error shape: unknown route 404, broken JSON 400, body
over 100 KB 413, crash 500. The API refuses to start with a clear message when a setting is invalid
(`config/env.ts`, Zod). Mongoose connects to a single-node replica set in Docker. Vitest + Supertest tests
use an in-memory MongoDB 8.0.38 (no Docker). Lessons from this stretch are in [journal/](../journal/README.md).

## M8 — Products list (REST)

- `GET /api/v1/products?limit=` (1–50, default 20), newest first (`createdAt`, then `_id`, so seeded items keep
  a stable order). Unknown query keys → `400 VALIDATION_ERROR` with `details` per field.
- Product: `name`, `description`, `pricePaise`, `imageUrl`, `stock`, timestamps; index `{ createdAt: -1, _id: -1 }`.
- `middleware/validate.ts` runs a Zod schema (`z.strictObject`); parsed values go on `res.locals` because
  Express 5's `req.query` is read-only. Limits in `constants/pagination.ts`.
- `npm run seed -w api` resets the 30 sample products by name and keeps all others; refuses in production; real photos
  from the web app's `/images/products`.
- Shared test DB helper `src/test/testDb.ts`.

## M9 — Products on the web

- Home page: `Latest products` grid (4 → 3 → 2 columns), card = square image, name (2 lines), `₹` price,
  `Out of stock` badge with a dimmed image.
- A `<Suspense>` with 8 skeleton cards and a `catchError` boundary around the grid only, so the banner always
  shows; error state `We couldn't load products.` + `Try again`; empty state `No products yet. Check back soon.`
- The page calls `await connection()` so `next build` never fetches; `fetch` with `cache: "no-store"`.
- `API_URL` setting (server-only, default `http://localhost:4000`), passed through Turborepo's strict env
  (`turbo.json` → `passThroughEnv`). Shared types in `@repo/shared`.

## M10 — Web tests

Vitest 5 in `apps/web`, `node` environment by default, `// @vitest-environment jsdom` per component test file;
Testing Library with `cleanup()` in a setup file (no globals). `fetch` is stubbed with `vi.stubGlobal`.
Covered: `formatPrice`, the products service, `ProductCard`. Async Server Components can't be unit-tested
(E2E later).

## M11 — GraphQL

- GraphQL Yoga mounted at `/graphql` (before the 404 handler), schema-first: each module exports type defs
  and resolvers (`<name>.graphql.ts`), joined in `apps/api/src/graphql/schema.ts`. Resolvers call the same
  services as REST.
- Bad arguments → `GraphQLError` with `extensions.code: VALIDATION_ERROR`; unexpected errors masked by a
  custom `maskError` and logged.
- Unknown field / bad syntax: `400` only for `Accept: application/graphql-response+json`, `200` for
  `application/json` (GraphQL over HTTP).
- Tests need `vitest.config.ts` to resolve without the `development` condition, or `graphql` loads twice
  ([journal](../journal/2026-12-06-two-graphql-instances-in-tests.md)).
- Beginner guide: [backend/graphql.md](../backend/graphql.md).

## M12 — Product detail + pagination

- REST: `GET /api/v1/products?page=&limit=` → `{ items, page, limit, total, totalPages }`;
  `GET /api/v1/products/:id` → product, `404 NOT_FOUND`, or `400` for a malformed id.
- GraphQL: `productPage(page, limit)` and `product(id)` (null when missing); `products(limit)` kept but
  `@deprecated` (GraphQL adds and deprecates instead of versioning).
- Offset pagination (numbered pages need a total); items can shift if a product is added while paging. Accepted.
- Web: 12 per page (fills 2/3/4 columns), `/?page=N#products`, pager `‹ Previous 1 … 4 [5] 6 … 12 Next ›` as
  plain links (works without JavaScript; helper with unit tests). Bad `?page` shows page 1; past the end shows
  `This page doesn't exist.` + a link to page 1.
- `/products/<id>`: back link, image, name, price, stock status, description (`white-space: pre-line`);
  skeleton while loading, `error.tsx` with `Try again`. Unknown ids get a **soft 404** (200 + `noindex`),
  chosen to keep the loading state.

## M13 — CI

- `.github/workflows/ci.yml`: on every push and on pull requests into `main`; one job,
  `Format, lint, type-check, test, build` (`npm ci` with `MONGOMS_DISABLE_POSTINSTALL=1`, then one step per
  check). Caches npm and the MongoDB binary; read-only permissions; 15-minute timeout; a newer push cancels
  the older run.
- `npm run verify` runs the same checks locally. `.nvmrc` pins Node 24.13.0 (npm 11.6.2, matching
  `devEngines`). `.gitattributes` forces LF so `format:check` passes on Windows.
- README has the badge and the steps to require the check on `main` (the user turns that on).

## M14 — Cart, checkout and place order

- **No sign-in then** (added in M15): the GraphQL context (`apps/api/src/graphql/context.ts`) loads the seeded demo buyer
  (`DEMO_USER_ID`) on every request; if it's missing, cart and order calls fail with `UNAUTHENTICATED`
  `Sign in required`. Auth will only change how the user id is found.
- **GraphQL:** `me`, `cart`, `order(id)` (null if not the user's); mutations `addToCart`, `updateCartItem`,
  `removeFromCart` (no-op if not in the cart), `placeOrder(input: { name, phone, address })`. Reference:
  [backend/api/cart-orders.md](../backend/api/cart-orders.md).
- **Rules:** quantity 1–10 per item and never above stock (`OUT_OF_STOCK` `Only N left of <product>`); name
  ≤ 80, phone 10 digits, address ≤ 300; `EMPTY_CART` when ordering nothing. Totals computed on the server.
- **Data:** `users`, `carts` (one per user: product ids + quantities; names and prices read live), `orders`
  (items copy name and price at order time; `paymentMethod: "COD"`, `status: "placed"`; index
  `{ userId, createdAt }`).
- **Place order:** checks every item's stock, then reduces each with a conditional update and clears the cart
  (no transaction yet: see `later.md`).
- **Web:** `Add to cart` on the product page (disabled when out of stock), Navbar count from `cart.itemCount`,
  `/cart` (− / + quantity, remove, total), `/checkout` (form prefilled from the user, `Cash on delivery`, summary),
  `/orders/<id>` (`Order placed`). Mutations run as Server Actions; `postGraphql` throws `GraphqlRequestError`
  carrying the API's code. New token `--color-error`.

## M15 — Sign up, sign in and roles

- **What works:** `/sign-up`, `/sign-in`, `Sign out`, and a cart and orders per person. A guest who presses
  `Add to cart` or opens `/cart`, `/checkout` or an order signs in first, then returns there.
- **Header:** a guest sees `Products` and `Sign in`; a signed-in person sees `Products`, `Cart` and a profile icon with a
  dropdown (name, email, `Profile`, `My orders`, `Sign out`). An admin reaches the dashboard from `/profile`, so the
  shop's header stays the same for everyone.
- **Tokens:** first one session token in the database; replaced in M20 by access and refresh tokens.
- **The cookie belongs to the web app** (`httpOnly`, `SameSite=Lax`, `Secure` in production). Next.js forwards the token;
  browser JavaScript never sees it.
- **Passwords:** scrypt from Node, no new dependency. Of OWASP's equally strong settings, the one that needs least memory.
- **Roles are checked in the API** (`requireUser`, `requireAdmin`). Sign-up only makes customers; the admin comes from
  `npm run create-admin -w api`.
- **Same answer** for an unknown email and a wrong password. `?next=` is followed only inside this site.
- **Found in the browser, not by unit tests:** a guest still counted as the demo buyer, so `/sign-in` sent them away.
- **Before going public:** limit sign-in attempts ([later.md](../later.md)).

Reference: [API](../backend/api/auth.md), [web](../frontend/README.md#accounts-featuresauth).

## M16 — Admin dashboard

- **What works:** `/admin` (orders, sales, products, customers, running low), add / edit / hide products, add stock, move
  orders placed → shipped → delivered, customer list. The buyer's order page shows the status, and
  `/orders` (My orders, added right after) lists all of a buyer's orders.
- **Access twice:** the web shows customers a 404; the API refuses every admin operation without the role.
- **`AdminProduct` is its own GraphQL type,** so `isHidden` never appears in the shop's `Product`.
- **Hide, don't delete:** past orders point at products. Hidden products are taken out of carts when the cart is read;
  otherwise an unseen line made every checkout fail.
- **Stock changes by an amount** in one conditional update; a typed total could wipe out a sale made a second earlier.
- **Sales is a `Float`** in GraphQL: `Int` stops at about ₹2.1 crore.
- **Pictures are links** that must start with `https://`; unapproved hosts skip Next.js resizing.
- **Found in the browser:** the tab title gave admin pages away on a customer's 404, and the menu crashed the page when the
  API was down.

Reference: [API](../backend/api/admin.md), [web](../frontend/README.md#admin-featuresadmin-appadmin).

## M18a — Product search

The search half of M18, built before auth; categories are still to come.

- **`/products`:** every product, 12 per page, with `Showing 13–24 of 40 products`, its own loading, error and empty
  states, and a pager that stays on the page (`getPageHref(page, basePath, search)`).
- **One search:** as you type, over the whole database, with a Search button that works without JavaScript. An
  earlier in-browser filter was removed: it only saw the 12 products on the page. How it works:
  [frontend README](../frontend/README.md#search-products-featuresproducts).
- **API:** `productPage(search:)`, GraphQL only; REST keeps rejecting `search`. The text is trimmed, at most 100
  characters, and escaped before it reaches `$regex`. The list and the count share one filter.
- **Index:** none for search. `explain()` shows every search reads all products (30, about 2 ms); when to revisit is
  in [later.md](../later.md).
- **Memoisation:** `useMemo`, `memo` and `useCallback` were measured for the in-browser filter and went with it;
  the server does the searching now.

## Not yet checked by hand

- M18a: the search with a real screen reader (the status region is only covered by tests).

- M11: GraphiQL opens at `http://localhost:4000/graphql` in development (and not in production).
- M12: the pager and detail page in a browser at 360px and desktop, keyboard focus, `Try again` once the API
  is back (checked with curl only).
- M13: cancel-in-progress (configured, never observed; also in `later.md`).

## M20 — Access and refresh tokens

- **What works:** a 15-minute access token (JWT) and a 7-day refresh token (random, stored hashed). `apps/web/proxy.ts` renews
  them, so shoppers notice nothing. Works without JavaScript.
- **Each refresh token works once.** An old one that comes back after 30 seconds ends that whole sign-in.
- **Why 30 seconds:** Next.js loads several things at once, and two of them can refresh with the same token.
- **Trade-off:** a stolen access token keeps working for up to 15 minutes after signing out. The user is still read from the
  database on every request, so a changed role or a deleted user counts at once.
- **`JWT_SECRET`** is required. Only `NODE_ENV=development` has a built-in one, so a public secret isn't used by accident.

Reference: [API](../backend/api/auth.md), [web](../frontend/README.md#accounts-featuresauth).

## M21 — Invoices, background worker and CSV export

- **Invoice:** the buyer downloads a PDF from the order; the admin, any order's. It is also emailed after an online order.
- **Worker:** its own process (`apps/api/src/worker.ts`), so a crash or a slow mail server never touches the shop.
- **BullMQ on Redis,** and a job holds only the order's id. The order itself remembers `pending` or `sent`, so nothing is lost
  while Redis is down: the worker looks for `pending` orders every minute.
- **An email could still arrive twice** after a crash between sending and saving. Email can't rule that out; a lost invoice is worse.
- **The download doesn't use the worker:** one PDF is quick, and it should work without Redis. Both use the same function.
- **REST for these two files,** because GraphQL can't send them. Next.js route handlers pass them on to the browser.
- **The export** is read and sent order by order. The page counts the lines, and saves the file only when all of it arrived.
- **Tried with** 10,240 orders (4.4 MB, about a second), and with Redis, the mail server and the API stopped at bad moments.

## M22 — Stores, walk-ins and the analytics role

- **What works:** the admin adds stores and analytics accounts at `/admin/stores` and can turn a store off. Store staff add a
  walk-in (name, phone), fill that customer's cart and complete the sale without an address. `/admin/orders` shows and filters by
  where each order was placed. `/analytics` shows sales for 7, 30 or 90 days.
- **The role decides, not the email.** The admin links a login to a store; a similar address gives nobody access.
- **The walk-in being served is a cookie on that till,** sent as `Walk-In-Id`. The API checks on every request that it is open and
  belongs to that store, so several tills can serve different people.
- **A walk-in's cart lives on the walk-in** and ends with it (`ordered` or `closed`).
- **Orders are all or nothing** (M23's first ticket, built here): stock, order, cart and walk-in change in one transaction.
- **Reports use Indian days** and add up all parts from the same rows. Analytics never sees customers.
- **Demo shop:** `npm run seed` makes 240 orders over 90 days, 10 customers, 4 stores and 4 office accounts. Orders that were really
  placed stay.
- **Limits:** one login per store, and one stock number for everything. The rest is in [later.md](../later.md).

Reference: [walk-ins](../backend/api/cart-orders.md#walk-ins-store-staff), [admin and reports](../backend/api/admin.md),
[web](../frontend/README.md#store-staff-featureswalkins-appwalk-ins).

## M23 — Coupons and gift cards

- **What works:** the admin makes coupons and gift cards. Shoppers, and store staff for a walk-in, type either in one box in the
  cart and see every amount taken off.
- **Coupons:** one main plus up to three extra, in a fixed order, at most 50% together. A second main coupon offers to replace the
  first. One that stopped working stays in the cart with the reason.
- **A gift card is money:** it pays after the coupons, has no 50% limit, counts as sales, and keeps what isn't spent. A card made
  for one customer works only in their account.
- **Limited uses and balances can't be overspent:** both change in the order's transaction, with one conditional update.
- **No surprise price:** the order carries the amount the buyer saw. If it changed, nothing is ordered and they decide again.
- **Gift card codes** are random, shown once and stored as a hash. A lost code can't be looked up: turn the card off and make a new
  one.

Reference: [cart and orders API](../backend/api/cart-orders.md#coupons), [admin API](../backend/api/admin.md),
[web](../frontend/README.md#coupons-and-gift-cards-featuresdiscounts-featuresgiftcards).

## M25 — Simpler code and more React hooks

- **Each hook has a real job:** `useContext` and `useReducer` for the toasts, `useLayoutEffect` for the line under the admin tab,
  `useOptimistic` for the cart quantity. None is there only to show it.
- **Without JavaScript** `Add to cart` still works, but a product's page often stays on its loading skeleton
  ([later.md](../later.md#search)).
- **The review** changed names and places, not behaviour. The bugs it found were fixed apart. The full list is in
  [code-review.md](../code-review.md).

Reference: [web](../frontend/README.md).

## M27 — The admin adds customers and resets passwords

- **What works:** `Add customer` at `/admin/customers`, and `Reset password` for every customer, store and analytics account. The
  email and new password are shown once, with `Copy sign-in details`.
- **Saved passwords can't be shown.** Only a one-way hash is stored. A readable copy would hand every password to anyone who gets
  the database, and people reuse them on other sites.
- **A reset ends every sign-in** of that account, in the same transaction. A page that is open works for up to 15 minutes more,
  until its access token expires.
- **An admin's password can't be reset here,** so one admin can't take over another's account: `npm run create-admin` does it.
- **The admin knows the password they set** until the person changes it (M28).

Reference: [admin API](../backend/api/admin.md), [web](../frontend/README.md#admin-featuresadmin-appadmin).

## M28 — Change your own password

- **What works:** `Change password` on the profile page asks for the current password and a new one.
- **The current password is asked for,** so someone at an unlocked computer can't take the account over.
- **Every sign-in ends,** because someone else may know the old password. This device gets new tokens in the same answer.
- **Store staff can't:** they share one login, so one person could lock out the other tills. The admin resets it (M27).

Reference: [auth API](../backend/api/auth.md).
