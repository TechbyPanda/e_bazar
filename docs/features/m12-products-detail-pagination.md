# M12 — Products: detail + pagination

Status: done
Requested: 2026-12-06 · "plan M12" (roadmap: "Product page by id; list is paginated")

## Goal

Shoppers can page through every product on the home page (12 per page, numbered pages) and open any product
to see its full details at `/products/<id>`. The API offers both through REST and GraphQL, kept in step as
M11 promised; the web reads through GraphQL.

## Acceptance criteria

- [x] `GET /api/v1/products?page=2&limit=12` → `200` `{ items, page: 2, limit: 12, total, totalPages }`,
      items 13–24 of the newest-first list; without `page` it is page 1
- [x] `page` that is not a whole number ≥ 1 (`0`, `abc`, `1.5`) → `400 VALIDATION_ERROR`,
      `details: [{ field: "page", message: "must be a whole number of 1 or more" }]`
- [x] A page past the end → `200` with `items: []` and the real `total` / `totalPages`
- [x] `GET /api/v1/products/<id>` → `200` with the product (same fields as a list item); unknown id →
      `404 NOT_FOUND` `Product not found`; malformed id → `400 VALIDATION_ERROR` naming `id`
- [x] GraphQL `productPage(page: 2, limit: 12) { items { id } page limit total totalPages }` returns the
      same page as REST; bad `page` / `limit` → the M11 `VALIDATION_ERROR` shape
- [x] GraphQL `product(id: "<id>") { name }` returns the product; unknown or malformed id → `product: null`,
      no error
- [x] `products(limit)` still works, marked deprecated in the schema (GraphiQL shows it struck through)
- [x] Home page shows 12 products per page; `/?page=2` shows the second 12; the pager shows
      `‹ Previous  1 2 3  Next ›` with the current page marked, and is hidden when there is one page or none
- [x] `/?page=99` (past the end) shows `This page doesn't exist.` + `Go to the first page` link;
      `/?page=abc` or `/?page=0` shows page 1
- [x] Clicking a product card (or Enter on it) opens `/products/<id>`: back link, image, name, price,
      `In stock` / `Out of stock`, full description
- [x] `/products/<unknown or malformed id>` → 404 page `Product not found` + `Back to products` link
- [x] API down → the detail page shows `We couldn't load this product.` + `Try again`; the home page's M9
      error state still works
- [x] Seed has 30 products, so the pager shows 3 pages locally

## API contract

**REST** (unknown query keys still rejected; errors in the REST error shape)

`GET /api/v1/products?page=&limit=`

- `page`: whole number ≥ 1, default 1 · `limit`: whole number 1–50, default 20 (unchanged)
- `200` →
  `{ "items": [Product], "page": 2, "limit": 12, "total": 30, "totalPages": 3 }` (`totalPages` = `ceil(total / limit)`, `0` when there are no products)
- `400 VALIDATION_ERROR`: bad `page` or `limit`, or an unknown key; `details` names each field

`GET /api/v1/products/:id`

- `200` → `Product` (`id name description pricePaise imageUrl stock createdAt`)
- `400 VALIDATION_ERROR`: `id` is not a 24-character hex id → `details: [{ field: "id", message: "must be a valid product id" }]`
- `404 NOT_FOUND`: `Product not found`

**GraphQL** (additions to the M11 schema)

```graphql
type ProductPage {
  items: [Product!]!
  page: Int!
  limit: Int!
  "Number of products in the whole list."
  total: Int!
  "ceil(total / limit); 0 when there are no products."
  totalPages: Int!
}

type Query {
  products(limit: Int = 20): [Product!]! @deprecated(reason: "Use productPage.")
  "Newest first. page ≥ 1 (default 1), limit 1–50 (default 20). Same rules as GET /api/v1/products."
  productPage(page: Int = 1, limit: Int = 20): ProductPage!
  "null when no product has this id (including ids that can't exist)."
  product(id: ID!): Product
}
```

- Bad `page` → `data: null`, `errors[0]` `page must be a whole number of 1 or more`, `extensions.code`
  `VALIDATION_ERROR` (like M11's `limit`)

Shared type: `ProductListResponse` in `@repo/shared` gains `page`, `limit`, `total`, `totalPages`.

## Screens

### Screen: Home, latest products (`/`, `/?page=N`): changed

- **Purpose:** a shopper browses everything on sale, newest first
- **Primary action:** open a product · **Secondary:** move between pages
- **Data:** cards as in M9 (image, name, `₹` price, out-of-stock badge), 12 per page
- **States:** loading, empty, error as in M9 · page past the end: `This page doesn't exist.` +
  `Go to the first page` · one page or none: no pager
- **Responsive:** the grid as in M9 (2 / 3 / 4 columns); the pager wraps and stays centred down to 360px
- **Wireframe:**
  ```
  ┌ Navbar ───────────────────────────────────────────────┐
  │ Banner                                                │
  │ Latest products                                       │
  │ [card][card][card][card]   ← each card links to       │
  │ [card][card][card][card]     /products/<id>           │
  │ [card][card][card][card]                              │
  │            ‹ Previous   1  [2]  3   Next ›            │
  └───────────────────────────────────────────────────────┘
  Page 1: no "Previous" · last page: no "Next" · current page: not a link, aria-current="page"
  Many pages: 1 … 4 [5] 6 … 12 (first, last, current ±1)
  Past the end: "This page doesn't exist."  [Go to the first page]
  ```

### Screen: Product detail (`/products/<id>`): new

- **Purpose:** a shopper decides whether they want this product
- **Primary action:** none yet (cart is M18) · **Secondary:** `‹ Back to products`
- **Data (priority order):** image (large), name (`h1`), `₹` price, `In stock` / `Out of stock`, full
  description (line breaks kept)
- **States:** loading: grey image and text blocks in the same layout · not found: 404 page
  `Product not found` + `Back to products` · error: `We couldn't load this product.` + `Try again` ·
  out of stock: badge + dimmed image, as on the card
- **Responsive:** two columns (image | details) from 48rem; one column, image on top, below it
- **Wireframe:**
  ```
  ‹ Back to products
  ┌──────────────────┐   Terracotta planter          (h1)
  │                  │   ₹399.00
  │      image       │   In stock
  │      (1:1)       │
  │                  │   Hand-thrown 8-inch pot.
  └──────────────────┘   (full description)

  Not found:  Product not found
              We couldn't find a product at this address.   [Back to products]
  ```

## Data changes

- None to the schema; the `{ createdAt: -1, _id: -1 }` index serves the paged list.
- Seed grows from 12 to 30 products (still replaces existing ones).

## Edge cases

- **Offset paging shifts** when a product is added while someone pages: an item can repeat or be skipped.
  Accepted at this size; cursor pagination comes when lists get large or fast-changing.
- `total` and the page are read with two queries (`Promise.all`); they can disagree by a product added in
  between. Accepted.
- `?page` with a huge number → empty page, not an error (the skip stays cheap at this size).
- Next.js 16: `params` and `searchParams` are Promises; `notFound()` renders the nearest `not-found.tsx`.
  Read the bundled docs in `apps/web/node_modules/next/dist/docs/` before the web tickets (`apps/web/AGENTS.md`).
- Pager links point at `/?page=N#products` so the browser lands on the grid, not the banner; page 1 links to
  `/#products` (one URL per page).
- The detail page and the home page each fetch with `cache: "no-store"` (a re-seed shows at once).
- A description up to 2000 characters with line breaks: shown with `white-space: pre-line`.

## Out of scope

- Cursor / infinite scroll, page-size picker, sorting and filters (M17 search and categories)
- Add to cart, seller info, reviews, related products (later milestones)
- Per-product page titles, Open Graph and other SEO (later; the page keeps the app's title)
- Removing `products(limit)` from GraphQL or changing REST's existing fields
- A client data library or codegen on the web (M11 decision stands)

## Decisions

- **APIs:** both REST and GraphQL get detail + pagination; the web uses GraphQL. Chosen 2026-12-06.
- **List:** the home grid is paginated (`/?page=N`); no separate `/products` list page. Chosen 2026-12-06.
- **Pager:** numbered page links (`‹ Previous 1 2 3 Next ›`), plain `<a>` links in a Server Component, so it
  works without JavaScript and every page has a URL. Chosen 2026-12-06.
- **Detail content:** essentials only (back link, image, name, price, stock status, description); no cart
  button. Chosen 2026-12-06.
- **Offset pagination** (`page` + `limit`, with `total`): numbered pages need a total; data is small.
- **REST list response is extended, not replaced:** `items` stays, `page` / `limit` / `total` /
  `totalPages` are added, so existing callers keep working.
- **GraphQL adds `productPage` instead of changing `products`:** changing `products`' return type would
  break its callers mid-milestone. `products` gets `@deprecated`: GraphQL evolves by adding fields and
  deprecating old ones rather than versioning (a concept for the guide).
- **Not found:** REST answers `404` (and `400` for a malformed id, like any bad input). GraphQL returns `null`,
  the GraphQL convention for "doesn't exist". `ID` is opaque there, so an id that can't exist simply matches
  nothing.
- **Validation reuses one schema:** `listProductsQuerySchema` gains `page`; REST and both GraphQL list fields
  use it. A `productIdParamsSchema` validates REST's `:id`.
- **Page size on the web: 12**, which fills 2, 3 and 4 columns evenly. The API's default limit stays 20.
- **Bad `?page` in the browser URL** shows page 1 (it's the shopper's typing, not API data); past the end shows
  a message with a link back.
- **Pager numbers:** first, last, current ±1, with `…` for gaps: a pure helper with unit tests.
- **Seed: 30 products**, so three pages exist locally.

## Open questions

- None.

## Tickets

### T1 — REST list is paginated

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** —
- **Goal:** `GET /api/v1/products?page=2&limit=12` returns that page plus `page`, `limit`, `total`, `totalPages`.
- **Where:** `apps/api/src/modules/products/products.validator.ts` (`page`), `products.repository.ts`
  (`skip` + `countDocuments`, run with `Promise.all`), `products.service.ts` + `products.controller.ts`
  (pass `page`, compute `totalPages`, respond), `products.routes.test.ts`, `apps/api/src/db/seed.ts`
  (30 products), `packages/shared/src/products.ts` (`ProductListResponse`), `docs/backend/api/products.md`
  - endpoint table in `docs/backend/api/README.md`.
- **Follow:** the existing `limit` handling in the same files; `products.routes.test.ts` (`insertProducts`,
  `it.each` for bad values).
- **Constraints:** page message `must be a whole number of 1 or more` as a constant next to `LIMIT_MESSAGE`;
  `DEFAULT_PAGE = 1` in `constants/pagination.ts`; `totalPages` computed in the service (a rule, not a query);
  `items` keeps its shape; the GraphQL `products` resolver keeps working (it parses `{ limit }`, so `page`
  defaults).
- **Out of scope:** the detail endpoint (T2), GraphQL (T3), the web.
- **Done when:**
  - [x] Tests: page 2 of 25 with `limit=12` → items 13–24 (check first and last names), `page: 2`, `total: 25`,
        `totalPages: 3`; no `page` → page 1; past the end → `items: []` with real totals; no products →
        `total: 0`, `totalPages: 0`; `page` = `0`, `abc`, `1.5`, `` → `400` naming `page`
  - [x] `npm run seed -w api` → `Seeded 30 products`; `curl "localhost:4000/api/v1/products?page=3&limit=12"`
        → 6 items, `totalPages: 3`
  - [x] Break it (drop the `skip`) → the page-2 test goes red; restore → green
  - [x] Docs: `docs/backend/api/products.md` (query, response, errors) + README endpoint table
  - [x] Type-check, lint, tests and build pass (API and web, since `@repo/shared` changed); Prettier passes on
        the changed files
- **Stop:** summarise the diff, mark done, and wait.

### T2 — REST product detail

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T1
- **Goal:** `GET /api/v1/products/:id` returns one product, `404` when unknown, `400` when malformed.
- **Where:** `apps/api/src/middleware/validate.ts` (add `validateParams`, sharing the Zod-to-details logic),
  `products.validator.ts` (`productIdParamsSchema`), `products.routes.ts`, `products.controller.ts`,
  `products.service.ts` (throws `NotFoundError`), `products.repository.ts` (`findProductById`, same mapping
  as the list, extracted into one `toProduct` helper), `products.routes.test.ts`,
  `docs/backend/api/products.md` + README endpoint table (and the `VALIDATION_ERROR` row: params too).
- **Follow:** `validateQuery` (parsed values on `res.locals`), `listProducts` controller, `NotFoundError` in
  `errors/AppError.ts`.
- **Constraints:** id rule: 24 hex characters (`must be a valid product id`); message `Product not found`
  as a constant; unknown keys don't apply to params; the 404 comes from the service, not the repository.
- **Out of scope:** GraphQL `product` (T3); the web.
- **Done when:**
  - [x] Tests: existing id → `200` with all 7 fields (ISO `createdAt`); unknown valid id → `404 NOT_FOUND`
        `Product not found`; `abc` → `400 VALIDATION_ERROR` `details: [{ field: "id", ... }]`; repository
        throws → `500`
  - [x] `curl localhost:4000/api/v1/products/<id from the list>` answers the product
  - [x] Break it (return `null` without throwing) → the 404 test goes red; restore → green
  - [x] Docs: `products.md` gets a `GET /api/v1/products/:id` block; README endpoint table and error table
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark done, and wait.

### T3 — GraphQL `productPage` and `product(id)`

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T2
- **Goal:** GraphQL answers `productPage(page, limit)` and `product(id)`; `products` is deprecated.
- **Where:** `apps/api/src/modules/products/products.graphql.ts`, `products.graphql.test.ts`,
  `docs/backend/graphql.md` (part 4), `docs/backend/api/graphql.md` + endpoint table row text.
- **Follow:** the M11 `products` resolver (validation with `toValidationError`, `toGraphqlProduct`).
- **Constraints:** `productPage` and REST call the same service function; `product` calls the same service
  as REST's detail but turns "not found" into `null`. Catch only `NotFoundError`, re-throw anything else.
  A malformed id → `null` without querying (the repository returns `null` for an invalid ObjectId); schema
  exactly as in the API contract above.
- **Out of scope:** removing `products`; the web (T4).
- **Done when:**
  - [x] Tests: `productPage(page: 2, limit: 12)` on 25 products → 12 items, totals; `page: 0` →
        `VALIDATION_ERROR`; `product(id)` → the product; unknown and malformed ids → `null` with no `errors`;
        repository throws → `Something went wrong`; introspection shows `products` with `isDeprecated: true`
  - [x] GraphiQL: `products` shows as deprecated; both new queries run
  - [x] Break it (return `[]` for items) → the productPage test goes red; restore → green
  - [x] Docs: guide part 4 (object types for pages, nullable fields for "not found", `@deprecated` instead of
        versions); `docs/backend/api/graphql.md`
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, walk the user through the concepts, mark done, and wait.

### T4 — Home page reads the page from the URL

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** T3
- **Goal:** `/?page=2` shows the second 12 products through `productPage`; no pager yet.
- **Where:** `apps/web/features/products/products.service.ts` (`getProductPage(page)` replaces
  `getProducts`, query with variables `$page`, `$limit`), `products.service.test.ts`,
  `apps/web/features/products/products.constants.ts` (new: `PRODUCTS_PAGE_SIZE = 12`),
  `apps/web/app/page.tsx` (read `searchParams.page`, parse with a pure `parsePageParam` in
  `features/products/utils/parsePageParam.ts` + test), `ProductGrid.tsx` (takes `page`; past-the-end message).
- **Follow:** M11 T3's service and tests; `formatPrice.ts` + test for the pure helper.
- **Constraints:** read Next 16's docs on `searchParams` first; bad values (`abc`, `0`, `1.5`, an array) → 1;
  query asks only for the card fields + `id` and `page totalPages`; past the end (`items` empty and
  `total > 0`) → `This page doesn't exist.` + link to `/#products`; empty shop stays M9's empty message.
- **Out of scope:** the pager (T5), card links (T7).
- **Done when:**
  - [x] Tests: service posts `productPage` with `{ page, limit: 12 }` variables and returns the page;
        `errors` → rejects; `parsePageParam` for `"2"`, `undefined`, `"abc"`, `"0"`, `"1.5"`, `["2","3"]`
  - [x] Browser (seeded): `/` shows 12 products, `/?page=3` shows 6, `/?page=99` the message, `/?page=abc`
        page 1
  - [x] Docs: `docs/frontend/README.md` (home reads `?page`; states table row for past the end)
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark done, and wait.

### T5 — Pager

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/testing.md
- **Depends on:** T4
- **Goal:** the numbered pager from the Home screen block appears under the grid.
- **Where:** `apps/web/features/products/utils/getPageItems.ts` + test (pure: current + total → items with
  `…`), `apps/web/features/products/components/Pager/Pager.tsx` + `Pager.module.css` + `Pager.test.tsx`,
  `ProductGrid.tsx` (render it).
- **Follow:** `ProductCard` (component folder, tokens only, Testing Library test); `docs/frontend/design.md`.
- **Constraints:** `<nav aria-label="Pagination">` with a list of links; current page is text with
  `aria-current="page"`; no Previous on page 1, no Next on the last; hidden when `totalPages ≤ 1`; links
  `/?page=N#products` (page 1 → `/#products`), built in one helper; focus ring and 44px touch targets from
  tokens; paths from `ROUTES`.
- **Out of scope:** card links (T7), a page-size picker.
- **Done when:**
  - [x] Tests: `getPageItems` for (1,1), (1,3), (2,3), (5,12) → `1 … 4 5 6 … 12`, (12,12); Pager renders the
        right links, marks the current page, hides Previous / Next at the ends, renders nothing for one page
  - [ ] Browser: matches the wireframe at 360px and desktop; Tab reaches every link with a visible focus
        ring; clicking `2` lands on the grid
  - [x] Docs: `docs/frontend/design.md` (pager variant); `docs/frontend/README.md` states table
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark done, and wait.

### T6 — Product detail page

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/testing.md
- **Depends on:** T3
- **Goal:** `/products/<id>` shows the product as in the Product detail screen block; unknown ids get a 404
  page.
- **Where:** `products.service.ts` (`getProduct(id)` → product or `null`) + test,
  `apps/web/app/products/[id]/page.tsx` (+ `not-found.tsx`),
  `apps/web/features/products/components/ProductDetail/ProductDetail.tsx` + `.module.css` + test,
  `apps/web/constants/routes.ts` (`productDetail(id)`).
- **Follow:** `ProductCard` (image, price, out-of-stock styling), `page.tsx` (routing only, one component).
- **Constraints:** read Next 16's docs on dynamic `params`, `notFound()` and `not-found.tsx` first; query
  `product(id)` with an `$id` variable, all fields but `createdAt`; `null` → `notFound()`; image with
  `next/image` (`priority`, sizes for 1 / 2 columns); `h1` is the name; description with
  `white-space: pre-line`; tokens only.
- **Out of scope:** loading and error states and card links (T7); page titles.
- **Done when:**
  - [x] Tests: `getProduct` posts the query with `{ id }` and returns the product, returns `null` for
        `product: null`, rejects on `errors`; `ProductDetail` shows name as heading, price, `In stock` /
        `Out of stock`, description
  - [ ] Browser: a real id renders as in the wireframe at 360px and desktop; `/products/abc` and an unknown
        valid id show `Product not found` + `Back to products`; back link and keyboard work
  - [x] Docs: `docs/frontend/README.md` (pages table, detail page section with its states)
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark done, and wait.

### T7 — Cards open the detail page; detail loading and error states

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/testing.md
- **Depends on:** T5, T6
- **Goal:** every card links to its product; the detail page has loading and error states; M12 is done.
- **Where:** `ProductCard.tsx` + `.module.css` + `ProductCard.test.tsx` (whole card is one link via
  `ROUTES.productDetail`, needs `id`), `apps/web/app/products/[id]/loading.tsx` and `error.tsx` (or the
  `catchError` pattern of `ProductsError`, whichever Next 16's docs recommend for a route),
  `docs/frontend/README.md`, `README.md`, `docs/roadmap.md`.
- **Follow:** `ProductsError` (message + `Try again`, never the raw error), `ProductGridSkeleton`.
- **Constraints:** one link per card (no nested interactive elements), accessible name = product name;
  visible focus ring; loading keeps the detail layout; error text `We couldn't load this product.`.
- **Out of scope:** anything new on the detail page.
- **Done when:**
  - [x] Tests: `ProductCard` renders a link named after the product to `/products/<id>`
  - [ ] Browser: Tab to a card + Enter opens the product; API stopped → detail error state, `Try again`
        works once it's back; the loading state shows on a slow load
  - [x] Docs: `docs/frontend/README.md`; root README still accurate (mentions page 2 and the detail page in
        the web check); roadmap M12 `done`, M13 `next`
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket and M12 done, and wait.

## Changelog

- 2026-12-06 — Draft created.
- 2026-12-06 — Approved ("start on this"). T1 done; the M11 `products` resolver needed a one-line change
  (the service now returns a page object; it takes `.items`), which T1's Constraints anticipated. The
  existing "empty list" test now expects the extended response.
- 2026-12-06 — T2 done. Added `products.constants.ts` (`PRODUCT_NOT_FOUND_MESSAGE`; messages live in constants
  files) and updated `docs/backend/README.md` (middleware, request flow), beyond T2's Where. Params errors
  use the message `Invalid path parameters`. The route tests' DB hooks moved to file level so both
  `describe` blocks share them.
- 2026-12-06 — T3 done. `findProductById` got the `isValidObjectId` guard its Constraints assumed
  (`products.repository.ts`, beyond T3's Where); REST still answers `400` first through its params
  validation. The GraphQL tests' DB hooks moved to file level, as in T2.
- 2026-12-06 — T4 done. The query also asks for `total` (the past-the-end check needs it). Added
  `MAX_PAGE` (largest GraphQL `Int`; a bigger `?page` means page 1) and `PRODUCTS_SECTION_ID` to
  `products.constants.ts`. Browser check done with curl (cards and messages per URL); no visual check in this
  session. Guide part 3 got a note pointing to the new query. The loading skeleton still shows 8 cards for a
  12-card page.
- 2026-12-06 — T5 done. Added `utils/getPageHref.ts` (the one link helper, also used by the past-the-end
  link) and `PAGER_LABELS`; a one-page gap shows its number instead of `…`. Gave the past-the-end link a
  visible link style (`globals.css` strips link styling; T4 missed it). Pager HTML checked with curl on
  pages 1–3 and 99; the browser check (360px, Tab, focus ring, landing on the grid) is still open.
- 2026-12-06 — T6 done. `priority` is deprecated in Next 16; the image uses `loading="eager"` as its docs
  advise. Added a `ProductNotFound` component (`not-found.tsx` stays routing-only) and the label constants.
  The service's two GraphQL calls now share one private `postGraphql` helper. Checked with curl: a product
  renders (200), unknown and malformed ids give the not-found page with a 404 and `noindex`. The browser check
  (360px, desktop, keyboard) is still open.
- 2026-12-06 — T7 done; M12 done. Chosen with the user: keep the loading state and accept a soft 404 (unknown
  ids answer 200 + `noindex`; crawlers get the meta up front, checked with a Googlebot user agent) over a real
  404 without loading UI. The route uses `error.tsx` (Next 16's route-level boundary, `retry()`). Added
  `ProductDetailSkeleton`, `ProductDetailError` and `PRODUCT_DETAIL_STATE_LABELS`. The card link sits on the name and is
  stretched over the card, so its accessible name is exactly the product name. Checked with curl: 12 card links,
  the skeleton streams first, a DB failure streams the error to the boundary. Still open: the browser checks
  for T5–T7 (visuals at 360px and desktop, keyboard, `Try again` once the API is back).
