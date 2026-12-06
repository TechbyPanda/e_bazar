# M10 — Web tests setup

Status: done
Requested: 2026-12-02 · roadmap M10: "`npm run test` runs one web component test"

## Goal

`npm run test` (root) runs the web's tests next to the API's, with no browser, server or Docker needed. The
M9 logic that can silently break is covered: price formatting, the products service, and the product card.
This sets the pattern every later web test copies.

## Acceptance criteria

- [x] `npm run test -w web` runs once and exits (no watch mode); `npm run test` from the root runs API and web
- [x] `formatPrice`: `44900` → `₹449.00`, `129900` → `₹1,299.00`, `12345678` → `₹1,23,456.78` (Indian grouping)
- [x] `getProducts`: calls `http://localhost:4000/api/v1/products` with `cache: "no-store"` and returns `items`;
      a `500` answer → throws; a network error → throws
- [x] `ProductCard`: shows the name as a heading, the `₹` price and an image with `alt` = the name;
      the `Out of stock` badge only when `stock` is 0
- [x] Breaking the code a test protects turns that test red (checked once per test file, then restored)
- [x] Tests need no running API, MongoDB or network; type-check, lint and build still pass

## API contract

None (no API change).

## Screens

None.

## Data changes

None.

## Edge cases

- Vitest can't render `async` Server Components (bundled Next.js guide), so `ProductGrid` is not unit-tested;
  its pieces are (service, card, price).
- `tsconfig.json` has `"jsx": "preserve"` for Next.js; Vitest must still compile JSX: set
  `oxc.jsx.runtime: "automatic"` in `vitest.config.ts` (no `@vitejs/plugin-react` needed).
- `@/` imports: Vite 8.4 resolves `tsconfig` paths itself (`resolve.tsconfigPaths: true`), so no
  `vite-tsconfig-paths`.
- Testing Library cleans up after each test only when Vitest globals are on; they are off (explicit imports),
  so a setup file calls `cleanup()` in `afterEach`.
- `next/image` outside Next.js: if it throws in jsdom (e.g. host checks), mock `next/image` with a plain
  `<img>` in that test file, and note it in the Changelog.
- `npm install` in this repo: prefix with `MONGOMS_DISABLE_POSTINSTALL=1` (CLAUDE.md), or the API's test
  MongoDB may be re-downloaded at the wrong version.
- `fetch` is stubbed per test with `vi.stubGlobal` and restored with `vi.unstubAllGlobals()`, so no test
  touches the network.
- `next build` type-checks every `.ts`/`.tsx` (tsconfig `include`), test files too: they must type-check.

## Out of scope

- `@testing-library/user-event` and MSW: added with the first test that clicks or mocks browser requests
  (likely the cart, M17)
- Testing `ProductGrid`, `ProductsError` (`catchError` relies on Next.js internals) and `page.tsx`: E2E
  tests later
- Coverage reports and thresholds; CI (M12)
- Moving UI strings into constants files

## Decisions

- **Dependencies:** minimal: `vitest` (same version as the API, 5.1.0), `jsdom`, `@testing-library/react`,
  `@testing-library/dom`, all dev dependencies of `apps/web`. Chosen 2026-12-02.
- **Tests:** `formatPrice`, `getProducts`, `ProductCard`. Chosen 2026-12-02.
- **Environment:** `node` by default (fast); component test files start with `// @vitest-environment jsdom`
  (react-ts/testing.md).
- **Files next to the code** (`formatPrice.test.ts` beside `formatPrice.ts`), explicit Vitest imports, no
  globals: same as the API.
- **`test` script:** `vitest run` (runs once), like the API. Turborepo's existing `test` task picks it up.
- **Strings:** tests assert the visible text as this spec states it (`Out of stock`); the components keep
  their text inline for now (see Out of scope).
- **Stubbing `fetch`, not the service:** `getProducts` is the unit; the network is the boundary.

## Open questions

- None.

## Tickets

### T1 — Vitest runs in the web, first test: `formatPrice`

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** —
- **Goal:** `npm run test -w web` runs a `formatPrice` unit test, and the root `npm run test` runs API and web.
- **Where:** `apps/web/package.json` (`vitest` 5.1.0 dev dependency, `"test": "vitest run"`),
  `package-lock.json` (from the install), `apps/web/vitest.config.ts` (new),
  `apps/web/features/products/utils/formatPrice.test.ts` (new), `docs/frontend/README.md` (Tests section).
- **Follow:** `apps/api/vitest.config.ts` and `apps/api/package.json` (`test` script).
- **Constraints:** install with `MONGOMS_DISABLE_POSTINSTALL=1 npm install -D vitest@5.1.0 -w web`; config:
  `environment: "node"`, `include: ["**/*.test.{ts,tsx}"]`, exclude `node_modules` and `.next`,
  `resolve.tsconfigPaths: true`; the test imports `formatPrice` with `@/`.
- **Out of scope:** jsdom, Testing Library, component tests (T3); the service (T2).
- **Done when:**
  - [x] `npm run test -w web` → 1 file, 3 tests passing (`₹449.00`, `₹1,299.00`, `₹1,23,456.78`)
  - [x] Root `npm run test` runs both `api:test` and `web:test`, all passing
  - [x] Break `formatPrice` (e.g. drop `/ 100`) → red; restore → green
  - [x] Docs: `docs/frontend/README.md` Tests section (how to run, where files live, node vs jsdom); stack
        line no longer says "Planned: Vitest"
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — `getProducts` tests (fetch stubbed)

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** T1
- **Goal:** the products service's URL, cache option, result and failures are proven without a network.
- **Where:** `apps/web/features/products/products.service.test.ts` (new).
- **Follow:** `formatPrice.test.ts` (explicit imports, arrange → act → assert).
- **Constraints:** `vi.stubGlobal("fetch", vi.fn(...))` per test, `vi.unstubAllGlobals()` in `afterEach`;
  `API_URL` unset in tests, so the URL is the default `http://localhost:4000/api/v1/products`; build
  responses with the real `Response` class (`Response.json({ items })`, `new Response(null, { status: 500 })`).
- **Out of scope:** changing the service (a failing test means a bug → `debug`); `config/env.ts` tests.
- **Done when:**
  - [x] Tests: calls the right URL with `{ cache: "no-store" }`; returns the `items` array; `500` → rejects;
        `fetch` rejecting (network down) → rejects
  - [x] Break the service (e.g. remove the `response.ok` check) → the 500 test goes red; restore → green
  - [x] Docs: none needed (T1 documented the pattern)
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — First component test: `ProductCard`

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** T2
- **Goal:** `ProductCard` renders in jsdom and its visible behaviour is tested; M10 is done.
- **Where:** `apps/web/package.json` + `package-lock.json` (`jsdom`, `@testing-library/react`,
  `@testing-library/dom` dev dependencies), `apps/web/vitest.config.ts` (`oxc.jsx.runtime: "automatic"`,
  `setupFiles`), `apps/web/vitest.setup.ts` (new: `afterEach(cleanup)`),
  `apps/web/features/products/components/ProductCard/ProductCard.test.tsx` (new), `docs/frontend/README.md`,
  root `README.md`, `docs/roadmap.md`.
- **Follow:** react-ts/testing.md "Components" example (query by role, assert what the user sees).
- **Constraints:** install with `MONGOMS_DISABLE_POSTINSTALL=1`; the test file starts with
  `// @vitest-environment jsdom`; queries by role (`heading`, `img`) and text; no class-name or snapshot
  assertions; if `next/image` fails in jsdom, mock it in this file only (see Edge cases).
- **Out of scope:** `ProductGrid`, `ProductsError`, user-event, MSW.
- **Done when:**
  - [x] Tests: heading with the name; `₹1,299.00` for `129900`; image with `alt` = name; `Out of stock` shown
        for `stock: 0` and absent for `stock: 5`
  - [x] Break the badge condition (e.g. `stock < 0`) → red; restore → green
  - [x] `npm run test` from the root passes with Docker stopped and the API not running
  - [x] Docs: `docs/frontend/README.md` (component tests, setup file); root `README.md` still accurate (test
        script line); M10 `done` and M11 `next` in the roadmap
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket and M10 done, and wait.

## Changelog

- 2026-12-02 — Draft created.
- 2026-12-03 — Approved; T1 done (Vitest in `apps/web`, `formatPrice` tests).
- 2026-12-03 — T2 done (`getProducts` tests, `fetch` stubbed).
- 2026-12-03 — T3 done (`ProductCard` tests in jsdom; `next/image` needed no mock). M10 done.
