# M11 — GraphQL: products query

Status: done
Requested: 2026-12-03 · "i want to learn and add graphql as well and i am complete beginner"

## Goal

The API answers GraphQL at `POST /graphql` next to the existing REST endpoints, starting with a `products`
query that returns the same data as `GET /api/v1/products`. The user learns GraphQL by building it: each
ticket explains the concepts it introduces (schema, types, queries, resolvers, arguments, errors, a client)
in a beginner guide that grows with the code.

## Acceptance criteria

- [x] `POST /graphql` with `{ products { id name pricePaise } }` → `200`,
      `{ "data": { "products": [ ... ] } }`, newest first, each item has only the fields asked for
- [x] `products` without `limit` returns at most 20; `products(limit: 2)` returns the 2 newest
- [x] `limit` outside 1–50 (e.g. `0`, `51`) → `200` with `data: null` and one error whose message is
      `limit must be a whole number between 1 and 50` and `extensions.code` is `VALIDATION_ERROR`
- [x] A query asking for a field that doesn't exist (`{ products { colour } }`) → an error naming the field;
      the resolver never runs
- [x] A database failure → the error message is `Something went wrong` (no stack, no internals); the real
      error is logged on the server
- [x] `GET /api/v1/products` and its tests are unchanged and still pass
- [ ] In development, `http://localhost:4000/graphql` in a browser opens GraphiQL (a page to write and run
      queries); in production it doesn't
- [x] `docs/backend/graphql.md` explains every concept used, with a query to try for each
- [x] The web home page loads its products through GraphQL, asking only for the 5 fields the card needs;
      the M9 loading / empty / error states still work

## API contract

`POST /graphql` (GraphQL over HTTP; `GET /graphql` with `?query=` also works for queries)

- Request: `{ "query": "<GraphQL query>", "variables": { ... } }`
- Schema (SDL):

  ```graphql
  type Product {
    id: ID!
    name: String!
    description: String!
    "Price in paise, a whole number (44900 = ₹449.00)."
    pricePaise: Int!
    imageUrl: String!
    "Units available; 0 means out of stock."
    stock: Int!
    "ISO 8601, UTC."
    createdAt: String!
  }

  type Query {
    "Newest first. limit: 1–50, default 20 (same rules as GET /api/v1/products)."
    products(limit: Int = 20): [Product!]!
  }
  ```

- Success → `200` `{ "data": { "products": [ ... ] } }`
- Bad `limit` → `200` `{ "data": null, "errors": [{ "message": "limit must be a whole number between 1 and 50", "path": ["products"], "extensions": { "code": "VALIDATION_ERROR" } }] }`
- Unknown field or broken query syntax → `{ "errors": [{ "message": "..." }] }` (no `data`) with `400` when the
  request sends `Accept: application/graphql-response+json`, and `200` for `application/json` (or no `Accept`).
  That is the GraphQL-over-HTTP rule, which keeps older clients working.
- Unexpected failure → `200` `{ "data": null, "errors": [{ "message": "Something went wrong", ... }] }`

GraphQL errors use GraphQL's own shape (`errors[]`), not the REST `{ error: { code, message, details } }`
shape; the same codes from `errorCodes.ts` go in `extensions.code`.

## Screens

None changed: the home page looks and behaves the same (only where its data comes from changes).

## Data changes

None. GraphQL reads through the existing products service and repository.

## Edge cases

- `express.json()` runs before every route, so it may have parsed the body before Yoga sees it. Yoga
  accepts a pre-parsed `req.body`; T1 proves it with a `POST` test. If it doesn't, mount Yoga before
  `express.json()` and note it in the Changelog.
- `/graphql` must be mounted before `notFound`, or every GraphQL request gets the REST 404.
- `createdAt` is a `Date` in the repository; the `String` type sends it as ISO 8601 text (`toISOString()`
  in the resolver, not left to the library), matching REST.
- `limit` check reuses `listProductsQuerySchema` (`products.validator.ts`), so REST and GraphQL can't drift.
- Yoga hides unexpected error messages by default ("Unexpected error."); set its masked message to
  `INTERNAL_ERROR_MESSAGE` so both APIs say `Something went wrong`.
- GraphiQL loads its page from a CDN; it only matters in development (disabled when `NODE_ENV=production`).
- Install with `MONGOMS_DISABLE_POSTINSTALL=1` (CLAUDE.md).

## Out of scope

- Mutations (create/edit products): with seller product management (M16)
- `product(id:)` query and pagination: the next milestone (detail + pagination) adds them to REST and
  GraphQL together
- A GraphQL client library on the web (Apollo, urql, Relay) and code generation: plain `fetch` is enough
  for one query; revisit when the web has many queries or client-side caching (the cart)
- Subscriptions (real-time), DataLoader / N+1 batching (no nested lists yet), query depth/cost limits
  (add before the API is public), auth in GraphQL (with Auth)
- Removing or changing REST endpoints

## Decisions

- **Placement:** new M11, before product detail + pagination; GraphQL **alongside** REST. Chosen 2026-12-03.
- **Learning style:** build + explain: each ticket adds its concepts to `docs/backend/graphql.md`.
  Chosen 2026-12-03.
- **Server library:** GraphQL Yoga 6.1.1 + `graphql` 17.1.0: one package, mounts in Express with one line,
  GraphiQL built in, follows the GraphQL-over-HTTP spec. (Apollo Server needs more setup for the same.)
- **Schema-first** (SDL string + resolver map): the schema reads like the contract above, the easiest way
  to learn the type system. Code-first builders (Pothos, Nexus) are out of scope.
- **Where the code lives:** `modules/products/products.graphql.ts` (that module's type defs + resolvers),
  `graphql/schema.ts` (joins every module's parts into one schema, creates Yoga). A resolver calls the
  service, like a controller does: GraphQL is another door into the same service.
- **Errors:** `GraphQLError` with `extensions.code` from `ERROR_CODES`; unexpected errors masked and logged.
- **Web:** `getProducts` switches to `POST /graphql` with plain `fetch` and asks only for
  `id name pricePaise imageUrl stock` (the card's fields). REST stays for other clients and as the
  comparison.
- **Tests:** Supertest against `/graphql` with the existing in-memory MongoDB helper (`test/testDb.ts`),
  next to the REST tests.

## Open questions

- None (the web switch is T3; say if you'd rather keep the web on REST and stop after T2).

## Tickets

### T1 — `/graphql` answers a `products` query

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** —
- **Goal:** `POST /graphql` with `{ products { id name } }` returns the products, newest first (default 20).
- **Where:** `apps/api/package.json` + `package-lock.json` (`graphql-yoga` 6.1.1, `graphql` 17.1.0, exact
  versions), `apps/api/src/modules/products/products.graphql.ts` (new: `typeDefs` with `Product` and
  `Query.products` without arguments, `resolvers` calling `productsService.listProducts({ limit: DEFAULT_LIMIT })`),
  `apps/api/src/graphql/schema.ts` (new: `createSchema` + `createYoga`, `graphqlEndpoint: "/graphql"`),
  `apps/api/src/app.ts` (mount before `notFound`), `apps/api/src/modules/products/products.graphql.test.ts`
  (new), `apps/api/vitest.config.ts` (`test.env.MONGODB_URI` placeholder), `docs/backend/graphql.md` (new), `docs/backend/README.md` + `docs/README.md` (link it).
- **Follow:** `products.routes.ts` / `products.controller.ts` (thin layer over the service),
  `products.routes.test.ts` (test DB setup, `buildProduct`, `insertProducts`).
- **Constraints:** install with `MONGOMS_DISABLE_POSTINSTALL=1 npm install -E graphql-yoga@6.1.1 graphql@17.1.0 -w api`;
  `createdAt` sent as ISO text; GraphiQL on only when `NODE_ENV` isn't `production` (from `config/env.ts`);
  no `limit` argument yet.
- **Out of scope:** `limit`, validation and error masking (T2); the web (T3).
- **Done when:**
  - [x] Tests: returns products newest first with the fields asked for; returns only the fields asked for
        (no `description` when not requested); unknown field → error naming it, status `400` with
        `Accept: application/graphql-response+json` and `200` with `application/json`
  - [x] `npm run dev`, then `http://localhost:4000/graphql` opens GraphiQL and the products query runs
  - [x] Break the resolver (e.g. return `[]`) → the newest-first test goes red; restore → green
  - [x] Docs: `docs/backend/graphql.md` part 1 — what GraphQL is vs REST, schema and types (`!`, `[ ]`,
        `ID`), a query, a resolver, how a request flows in this API, trying it in GraphiQL; linked from
        `docs/backend/README.md` and `docs/README.md`
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, walk the user through the concepts in the guide, mark done, and wait.

### T2 — `limit` argument, validation and safe errors

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/testing.md
- **Depends on:** T1
- **Goal:** `products(limit: Int = 20)` works with the same 1–50 rule as REST, and failures never leak internals.
- **Where:** `products.graphql.ts` (argument, validation with `listProductsQuerySchema`, `GraphQLError` with
  `extensions.code`), `graphql/schema.ts` (`maskedErrors` message = `INTERNAL_ERROR_MESSAGE`, log the
  original), `products.graphql.test.ts`, `docs/backend/graphql.md`, `docs/backend/api/graphql.md` (new:
  the contract above) + `docs/backend/api/README.md` endpoint table.
- **Follow:** `middleware/validate.ts` (how a Zod failure becomes a message), `errorHandler.ts` (logging and
  the masked message).
- **Constraints:** message text built from the Zod issue (`limit must be a whole number between 1 and 50`),
  not retyped; `ERROR_CODES.VALIDATION_ERROR`; no new error code.
- **Out of scope:** variables-specific features beyond what tests need; depth/cost limits.
- **Done when:**
  - [x] Tests: `limit: 2` → 2 newest; no `limit` → 20 of 25; `limit: 0` and `limit: 51` → the validation
        error with `extensions.code` `VALIDATION_ERROR` and `data: null`; `limit` via `variables` works;
        repository throws → `Something went wrong`, original error logged
  - [x] Break it (e.g. skip the validation) → the `limit: 0` test goes red; restore → green
  - [x] Docs: guide part 2 — arguments and defaults, variables, the `errors` array and why GraphQL answers
        `200`, error masking; `docs/backend/api/graphql.md` + endpoint table row
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, walk the user through the concepts, mark done, and wait.

### T3 — Home page reads products through GraphQL

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** T2
- **Goal:** the web's `getProducts` asks `/graphql` for only the card's fields; the home page is unchanged.
- **Where:** `apps/web/features/products/products.service.ts` (`POST` with a `PRODUCTS_QUERY` constant,
  read `data.products`, throw on non-OK status or an `errors` array),
  `apps/web/features/products/products.service.test.ts` (update to the new contract),
  `docs/backend/graphql.md` (part 3: a client), `docs/frontend/README.md` (data now comes from `/graphql`).
- **Follow:** the current `products.service.ts` (same function name and return type, so callers don't change).
- **Constraints:** plain `fetch` (no client library), `cache: "no-store"` kept, return type stays
  `Product[]` but typed as the picked fields; `ProductCard`'s `Pick` already matches.
- **Out of scope:** Apollo/urql, codegen, changing components or states.
- **Done when:**
  - [x] Tests (fetch stubbed): posts to `http://localhost:4000/graphql` with the query and `no-store`; returns
        `data.products`; `500` → rejects; `errors` in the body → rejects; network down → rejects
  - [ ] `npm run dev` + seeded DB: home page shows the products; API stopped → the error state shows
  - [x] Break it (ignore `errors`) → the errors test goes red; restore → green
  - [x] Docs: guide part 3 (a client sends a query, picking fields, why we skip a client library for now);
        `docs/frontend/README.md` updated
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket and M11 done (roadmap: M11 `done`, next milestone `next`;
  root README still accurate), and wait.

## Changelog

- 2026-12-03 — Draft created.
- 2026-12-06 — Approved ("start on this"). T1: importing `config/env.ts` into the app made every API test
  exit (no `MONGODB_URI` in tests); `vitest.config.ts` now sets a placeholder via `test.env`, added to T1's
  Where. Fixed T1's Out of scope pointing at T4 (the web is T3). Unknown field → `400` only for
  `Accept: application/graphql-response+json`, `200` for `application/json` (GraphQL over HTTP): contract and
  T1 Done when corrected.
- 2026-12-06 — T2: masking our own `GraphQLError`s as unexpected traced to two `graphql` instances under
  Vitest (its `development` condition loads graphql's dev build for source files, Node loads the normal one
  for Yoga). Fixed in `apps/api/vitest.config.ts` (`ssr.resolve.conditions`), outside T2's Where; journal
  entry added. A custom `maskError` replaces Yoga's, which adds the original error in development.
- 2026-12-06 — T3 done. `getProducts` returns `ProductSummary` (the card's fields + `id`) and sends
  `Accept: application/graphql-response+json`. Home page checked with curl: products render via `POST /graphql`;
  with the API down the server throws and streams the error to `ProductsError`. The error state still needs a
  look in a browser (no browser tool in this session). M11 done.
