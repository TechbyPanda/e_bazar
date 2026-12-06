# Frontend

`apps/web`: the e_bazar storefront.

## Stack

| What       | Version | Notes                                                             |
| ---------- | ------- | ----------------------------------------------------------------- |
| Next.js    | 16.3.8  | App Router; Turbopack dev server                                  |
| React      | 19.2.8  |                                                                   |
| TypeScript | 7.0.2   | Strict; `@/` imports from the app root                            |
| Styling    | —       | CSS Modules per component, design tokens as CSS variables         |
| Font       | —       | Roboto, self-hosted with `next/font/local` (no Google Fonts call) |
| Tests      | 5.1.0   | Vitest (same version as the API), Testing Library, jsdom          |

API data is fetched by Server Components on the Next.js server (no client data library yet). React Query
comes later, when client state (the cart) needs it.

## Folders (`apps/web`)

| Path                 | What                                                                   |
| -------------------- | ---------------------------------------------------------------------- |
| `app/`               | Routes and the root layout only                                        |
| `app/globals.css`    | Design tokens (colours, spacing, radius, shadow, font) and base styles |
| `app/fonts/`         | Self-hosted Roboto                                                     |
| `components/layout/` | App-wide chrome rendered by the root layout (`Navbar`)                 |
| `features/<name>/`   | Code for one feature, e.g. `features/home/components/HomeBanner`       |
| `constants/`         | Shared constants, e.g. `routes.ts`                                     |
| `config/env.ts`      | Settings: the only place that reads `process.env`                      |

Types shared with the API (e.g. `Product`) come from `@repo/shared` (`packages/shared/src`).

Each component is a folder: `Name/Name.tsx` + `Name/Name.module.css`.

## Pages

| Path       | What                             | Status               |
| ---------- | -------------------------------- | -------------------- |
| `/`        | Home: banner, latest products    | done (M9)            |
| `/sign-in` | Sign in (linked from the navbar) | 404 until auth (M14) |
| `/cart`    | Cart (linked from the navbar)    | 404 until cart (M18) |

Every link path comes from `constants/routes.ts`; never hard-code a path in a component.

### Home: latest products (`features/products`)

`ProductGrid` (a Server Component) fetches `GET /api/v1/products` through `products.service.ts` on every
request (`connection()`, `cache: "no-store"`), so `next build` never calls the API. Each state stays inside
the products section; the banner always shows:

| State   | What the shopper sees                                                           | Where                                 |
| ------- | ------------------------------------------------------------------------------- | ------------------------------------- |
| Loading | 8 grey placeholder cards (screen readers: `Loading products…`)                  | `ProductGridSkeleton` in `<Suspense>` |
| Empty   | `No products yet. Check back soon.`                                             | `ProductGrid`                         |
| Error   | `We couldn't load products.` + `Try again` (re-fetches without a page reload)   | `ProductsError` (`catchError`)        |
| Success | Cards: image, name (2 lines), `₹` price, `Out of stock` badge when `stock` is 0 | `ProductGrid` → `ProductCard`         |

## Design

Theme, tokens and component variants: [design.md](design.md). Components use tokens only, never raw
colours or sizes.

## Tests

- Run once: `npm run test -w web` (or `npm run test` from the root for API and web). One file:
  `npx vitest run formatPrice` from `apps/web`; watch mode: `npx vitest` from `apps/web`.
- Files live next to the code: `formatPrice.ts` → `formatPrice.test.ts`. Config: `apps/web/vitest.config.ts`.
- Explicit imports (`import { describe, expect, it } from "vitest"`), no globals; `@/` imports work as in the app.
- Environment is `node` (fast, no DOM) by default. A file that renders React starts with
  `// @vitest-environment jsdom` (example: `ProductCard.test.tsx`).
- Components: render with Testing Library and query by role or visible text (`getByRole("heading")`),
  never by class names; no snapshots. `vitest.setup.ts` unmounts after each test (`cleanup`).
- JSX compiles through Vite's `oxc` (`jsx.runtime: "automatic"`); no `@vitejs/plugin-react` needed.
- `async` Server Components (`ProductGrid`) can't render in Vitest: test their pieces (service, card).
- Tests need no running API, MongoDB or network.

## Settings

Read in `config/env.ts`; local values in [apps/web/.env.example](../../apps/web/.env.example) (copy to
`apps/web/.env.local` to change them).

| Name      | Default                 | What                                                                                           |
| --------- | ----------------------- | ---------------------------------------------------------------------------------------------- |
| `API_URL` | `http://localhost:4000` | Base URL of the API, used only on the Next.js server; not a URL → `Invalid web settings` error |

Turborepo passes it to `npm run dev` through `passThroughEnv` in `turbo.json`.
