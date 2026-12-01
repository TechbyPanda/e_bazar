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

Planned: React Query for API data (M9), Vitest + Testing Library + MSW for tests (M10).

## Folders (`apps/web`)

| Path                 | What                                                                   |
| -------------------- | ---------------------------------------------------------------------- |
| `app/`               | Routes and the root layout only                                        |
| `app/globals.css`    | Design tokens (colours, spacing, radius, shadow, font) and base styles |
| `app/fonts/`         | Self-hosted Roboto                                                     |
| `components/layout/` | App-wide chrome rendered by the root layout (`Navbar`)                 |
| `features/<name>/`   | Code for one feature, e.g. `features/home/components/HomeBanner`       |
| `constants/`         | Shared constants, e.g. `routes.ts`                                     |

Each component is a folder: `Name/Name.tsx` + `Name/Name.module.css`.

## Pages

| Path       | What                             | Status               |
| ---------- | -------------------------------- | -------------------- |
| `/`        | Home: navbar and banner          | done (M2)            |
| `/sign-in` | Sign in (linked from the navbar) | 404 until auth (M13) |
| `/cart`    | Cart (linked from the navbar)    | 404 until cart (M17) |

Every link path comes from `constants/routes.ts`; never hard-code a path in a component.

## Design

Theme, tokens and component variants: [design.md](design.md). Components use tokens only, never raw
colours or sizes.

## Settings

None yet. The API URL arrives with M9.
