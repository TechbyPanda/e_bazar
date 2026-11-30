# M2 — Web runs: navbar + banner

Status: in-progress
Requested: 2026-11-30 · "check that our project is running by running our web app and showing some dummy
UI: a navbar or a banner, that's it"

## Goal

Running `npm run dev` and opening `http://localhost:3000` shows the e_bazar home page with a navbar and a
banner in the Clean Material look. Nothing is clickable in a meaningful way yet; it proves the web app runs.

## Acceptance criteria

- [ ] Page background is light grey (`#f8f9fa`) and text uses the Roboto font
- [ ] Navbar: "e_bazar" on the left (links to `/`); "Sign in" link and "Cart" with a `0` badge on the right
- [ ] Banner below the navbar: headline "Shop from sellers across India", one line of supporting text,
      and a "Start shopping" button
- [ ] Every link/button shows a visible focus ring when reached with Tab
- [ ] At 360px wide everything fits with no horizontal scroll; the banner text wraps
- [ ] Browser tab title is "e_bazar"

## API contract

None (no backend calls in this milestone).

## Screens

### Home (`/`)

- **Purpose:** prove the web app runs; first impression of the shop.
- **Primary action:** "Start shopping" (no destination yet).
- **Data:** static text only.
- **States:** static page, so no loading / empty / error states yet.
- **Responsive:** navbar stays one row at 360px (logo left, links right); banner padding shrinks and
  text wraps.
- **Wireframe:**
  ```
  ┌──────────────────────────────────────────────────────────┐
  │ e_bazar                               Sign in   Cart (0) │  navbar: white, bottom border
  ├──────────────────────────────────────────────────────────┤
  │                                                          │
  │   Shop from sellers across India                         │  banner: blue tint background
  │   Thousands of products from trusted local sellers.      │
  │   [ Start shopping ]                                     │  filled pill button
  │                                                          │
  └──────────────────────────────────────────────────────────┘
  ```

## Data changes

None.

## Edge cases

- Very narrow screens (320px): "Sign in" and "Cart (0)" still fit; logo never wraps.

## Out of scope

- Real sign-in, cart count, search, product list, footer (later milestones)
- A reusable `Button` component (added when a second feature needs one)
- Dark mode, web tests (M10)

## Decisions

- **Tokens:** only what this page uses: colours (bg, surface, text, muted, primary, primary-tint,
  border), spacing scale (4/8/12/16/24/32/48), radius (8px, pill 999px), shadow, font. More tokens arrive
  when components need them.
- **Font:** Roboto self-hosted with `next/font/local` (`app/fonts/Roboto-Latin-Variable.woff2`, Latin, weights 400–700); the starter Geist font files are removed.
- **Navbar home:** `components/layout/Navbar/` (app-wide chrome used by the root layout, not a feature);
  rendered from `app/layout.tsx` so every page gets it.
- **Banner home:** `features/home/components/HomeBanner/`, rendered by `app/page.tsx`.
- **Link targets:** paths live in `constants/routes.ts` (`home: "/"`, `signIn: "/sign-in"`,
  `cart: "/cart"`). `/sign-in` and `/cart` show Next's 404 until those milestones; that is expected.
- **"Start shopping":** links to `#products` (the product list section that M9 adds to this page), so
  it does nothing harmful now.
- **Cart:** text "Cart" plus a count badge, no icon library; screen readers hear "Cart, 0 items".

## Open questions

- None (navbar, banner and styling chosen on 2026-11-30).

## Tickets

### T1 — Theme tokens and font

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/themes.md
- **Depends on:** —
- **Goal:** The app uses Clean Material colours, spacing and the Roboto font through CSS variables.
- **Where:** `apps/web/app/globals.css`, `apps/web/app/layout.tsx`, `apps/web/app/fonts/` (replace Geist with Roboto).
- **Follow:** Clean Material block in react-ts/themes.md.
- **Constraints:** light only (remove the starter dark-mode block); tokens named by role
  (`--color-primary`, `--space-4`), not by value.
- **Out of scope:** navbar, banner, any component.
- **Done when:**
  - [x] `npm run dev`, open `http://localhost:3000`: grey background, placeholder text in Roboto
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T2 — Navbar

- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T1
- **Goal:** Every page shows the navbar from the wireframe.
- **Where:** `apps/web/components/layout/Navbar/Navbar.tsx`, `Navbar.module.css`,
  `apps/web/constants/routes.ts`, `apps/web/app/layout.tsx` (render it).
- **Follow:** react-ts folder structure; tokens from T1 only, no raw colour values.
- **Constraints:** `<header>` + `<nav aria-label="Main">`; Next `<Link>`; cart badge has an accessible
  name "Cart, 0 items".
- **Out of scope:** real auth state, real cart count, mobile menu.
- **Done when:**
  - [x] At `localhost:3000`: logo left, "Sign in" and "Cart (0)" right; Tab shows a focus ring on each
  - [x] At 360px wide (browser dev tools) it stays on one row with no horizontal scroll
  - [x] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done, and wait for the user to check it.

### T3 — Home banner

- **Status:** in-progress
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T2
- **Goal:** The home page shows the banner from the wireframe instead of the placeholder text.
- **Where:** `apps/web/features/home/components/HomeBanner/HomeBanner.tsx`, `HomeBanner.module.css`,
  `apps/web/app/page.tsx`.
- **Follow:** Navbar from T2 (CSS Module + tokens).
- **Constraints:** headline is the page's only `<h1>`; button is a filled pill link to `#products`;
  text strings in the component, not in `app/page.tsx`.
- **Out of scope:** images, carousel, product list.
- **Done when:**
  - [ ] At `localhost:3000`: banner under the navbar with headline, text and "Start shopping" button
  - [ ] At 360px wide the text wraps and nothing scrolls sideways
  - [ ] Lint, type-check and build pass
- **Stop:** summarise the diff, mark this ticket done and M2 done on the roadmap, and wait.

## Changelog

- 2026-11-30 — Draft created.
- 2026-11-30 — T1: font switched from `next/font/google` to self-hosted `next/font/local`, because Turbopack's
  dev server failed to load Google fonts ("Can't resolve '@vercel/turbopack-next/internal/font/google/font'").
  Agreed with the user.
- 2026-11-30 — T2: also added the `@/*` path alias to `apps/web/tsconfig.json` (react-ts imports across
  folders use `@/`; it was missing).
