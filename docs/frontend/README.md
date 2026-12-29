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

API data is fetched by Server Components on the Next.js server, through the API's GraphQL endpoint with plain
`fetch` (no client data library yet). React Query
comes later, when client state (the cart) needs it.

## Folders (`apps/web`)

| Path                 | What                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`               | Routes and the root layout only                                                                                                                 |
| `app/globals.css`    | Design tokens (colours, spacing, radius, shadow, font) and base styles                                                                          |
| `app/fonts/`         | Self-hosted Roboto                                                                                                                              |
| `components/ui/`     | Shared pieces: `TextField`, `TextAreaField` (both on `FieldShell`), `SubmitButton`, `FormError`, `CopyButton`, `Toast`, `Pager`, `Avatar`       |
| `components/layout/` | App-wide chrome rendered by the root layout (`Navbar`)                                                                                          |
| `features/<name>/`   | Code for one feature, e.g. `features/home/components/HomeBanner`                                                                                |
| `constants/`         | Shared constants: `routes.ts`, `paging.ts`, `errors.ts`, `app.ts` (the shop's name)                                                             |
| `styles/`            | CSS that several features use: `shared.module.css` (page frame, buttons, tables), `visuallyHidden.module.css`                                   |
| `types/`             | Types that several features use: `Page<Item>`, `RowActionState`                                                                                 |
| `lib/`               | App-wide helpers: `graphql.ts`, `session.ts` (the two token cookies), `money.ts`, `formatDate.ts`, `getPageHref.ts`, `submitWithoutReset.ts`, … |
| `config/env.ts`      | Settings: the only place that reads `process.env`                                                                                               |

Types shared with the API (e.g. `Product`) come from `@repo/shared` (`packages/shared/src`).

Each component is a folder: `Name/Name.tsx` + `Name/Name.module.css`.

## Pages

| Path                                    | What                                                                                                       | Status                  |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------- |
| `/`                                     | Home: banner, latest products, 12 per page (`?page=N`)                                                     | done (M9, paged in M12) |
| `/products`                             | All products, 12 per page, with search (`?q=`, `?page=N`)                                                  | done (M18a)             |
| `/products/<id>`                        | Product detail                                                                                             | done (M12)              |
| `/sign-in`                              | Sign in (`?next=` is the path to return to)                                                                | done (M15)              |
| `/sign-up`                              | Create an account (`?next=` too)                                                                           | done (M15)              |
| `/profile`                              | Name, email, links to My orders and (admin only) the dashboard, sign out                                   | done (M15)              |
| `/profile/password`                     | Change your own password (not for store staff, who share a login)                                          | done (M28)              |
| `/cart`                                 | Cart                                                                                                       | done (M14)              |
| `/checkout`                             | Delivery details, way to pay, place order                                                                  | done (M14, M24)         |
| `/orders/<id>/pay`                      | Finish an online payment (the demo gateway's page); without a started payment it goes to the order         | done (M24 T1)           |
| `/orders`                               | My orders: newest first, 10 per page; one order beside the list (`?order=`)                                | done (M16)              |
| `/orders/<id>`                          | A placed order                                                                                             | done (M14)              |
| `/walk-ins`                             | Store staff: add, choose or close a customer being served (`?next=`)                                       | done (M22)              |
| `/analytics`                            | Sales for 7, 30 or 90 days (`?days=`); admin and analytics accounts                                        | done (M22)              |
| `/admin`                                | Overview: orders, sales, products, customers, running low                                                  | done (M16)              |
| `/admin/products`, `/new`, `/<id>`      | List, add and edit products; add stock; hide                                                               | done (M16)              |
| `/admin/orders`                         | Everyone's orders (`?status=`, `?source=online` or a store's id), one button for the next step, CSV export | done (M16)              |
| `/admin/coupons`, `/new`                | Coupons: list, add, turn off                                                                               | done (M23)              |
| `/admin/gift-cards`, `/new`             | Gift cards: list, add (code shown once), turn off                                                          | done (M23)              |
| `/admin/customers`, `/new`              | Customers and their number of orders; add one, reset a password                                            | done (M16)              |
| `/admin/stores`, `/new`, `/new-analyst` | Stores and their logins (add, turn off); analytics accounts; reset a password                              | done (M22)              |

Every link path comes from `constants/routes.ts`; never hard-code a path in a component.

### Home: latest products (`features/products`)

Products come 12 per page (`PRODUCTS_PAGE_SIZE`). `app/page.tsx` reads `?page` from the URL with
`parsePageParam` (anything that isn't a valid page number, such as `abc`, `0` or a repeated `page`, means page 1) and
passes it to `ProductGrid`. `ProductGrid` (a Server Component) loads that page through `products.service.ts` on every request
(`connection()`, `cache: "no-store"`), so `next build` never calls the API. The service's `getProductPage` posts a GraphQL
query (`PRODUCT_PAGE_QUERY`, `productPage` with `$page` and `$limit` variables) to the API's `/graphql`, asking only for the card's
fields plus `id` (`ProductSummary`) and `page`, `total`, `totalPages`, and throws on a non-OK status or an `errors` array ([GraphQL guide, part 3](../backend/graphql.md#part-3-a-client-the-web-app-asks-for-its-data)). Each state stays inside
the products section; the banner always shows:

| State              | What the shopper sees                                                                                                                 | Where                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Loading            | 8 grey placeholder cards (screen readers: `Loading products…`)                                                                        | `ProductGridSkeleton` in `<Suspense>`   |
| Empty              | `No products yet. Check back soon.`                                                                                                   | `ProductGrid`                           |
| Past the end       | `/?page=99`: `This page doesn't exist.` + `Go to the first page` (to `/#products`)                                                    | `ProductGrid`                           |
| Error              | `We couldn't load products.` + `Try again` (re-fetches without a page reload)                                                         | `ProductsError` (`catchError`)          |
| Success            | Cards: image, name (2 lines), `₹` price, `Out of stock` badge when `stock` is 0; each card is one link to `/products/<id>`            | `ProductGrid` → `ProductCard`           |
| More than one page | Pager under the grid: `‹ Previous  1 2 3  Next ›` (links to `/?page=N#products`; page 1 is `/#products`); hidden for one page or none | `Pager` (`getPageItems`, `getPageHref`) |

### Search (`/products`, `features/products`)

`?q=` holds the search. `app/products/page.tsx` reads it with `parseSearchParam` (trimmed, cut at 100 characters)
and `ProductGrid` asks the API for matching products, so it searches every product, not only the current page.

- **As you type:** `ProductSearchForm` (a Client Component) uses `useProductSearch`: 300 ms after the last key it
  calls `router.replace` with the new `?q=`, starting at page 1. The button says `Searching…` meanwhile. The router
  drops an older navigation when a new one starts, so a slow answer never replaces a newer one. Back leaves the
  search instead of undoing it letter by letter.
- **Without JavaScript:** it is a plain GET form. Search results skip `<Suspense>`, which would stream them as hidden
  HTML; the page without a search keeps its skeleton.
- **Keyboard:** `/` focuses the box (`useSlashToFocus`), `Escape` clears it, `Clear search` returns focus to it.
- **States:** heading `Results for “…”`, `Showing 13–24 of 26 products` (`ResultsSummary`), `No products match “…”.` with
  `Clear search`. Screen readers hear `5 products found` (`SearchStatus`). A new search clears an earlier error.
- The pager keeps the search (`getPageHref`).

### Product detail (`/products/<id>`, `features/products`)

`app/products/[id]/page.tsx` awaits `params`, loads the product with `getProduct(id)` (GraphQL
`product(id: $id)`, `PRODUCT_DETAIL_QUERY`, `cache: "no-store"`) and renders `ProductDetail`: back link to
`/#products`, the image (`loading="eager"`, it's above the fold), the name as the page's `h1`, `₹` price,
`In stock` or the `Out of stock` badge with a dimmed image, and the full description (line breaks kept).
Two columns from 48rem, one below.

| State     | What the shopper sees                                                                                                                                                                                          | Where                                              |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Loading   | Grey blocks in the detail layout (screen readers: `Loading product…`)                                                                                                                                          | `loading.tsx` → `ProductDetailSkeleton`            |
| Error     | `We couldn't load this product.` + `Try again` (re-renders the route without a reload)                                                                                                                         | `error.tsx` → `ProductDetailError`                 |
| Not found | `Product not found` + `Back to products`, for unknown and malformed ids alike. Status 200 with `noindex` (a soft 404: the page streams because of the loading state; crawlers get the `noindex` meta up front) | `notFound()` → `not-found.tsx` → `ProductNotFound` |
| Success   | The product as above                                                                                                                                                                                           | `ProductDetail`                                    |

### Errors

`app/error.tsx` shows a message and `Try again` for any page without its own error page.

### Cart (`features/cart`)

- **Quantity:** `CartItemRow` shows the new quantity and line total at once (`useOptimistic`). The order total follows when the API has
  answered. If it refuses, the old quantity comes back with the reason. Quick clicks are sent one after the other.

### Toasts (`components/ui/Toast`)

`const showToast = useToast()`, then `showToast({ message: "Saved", link? })` from any client component.

- **What it is for:** confirming something that worked. Errors stay next to the form, because people need time to act on them.
- **Rules** (`toastReducer`): at most three, and the same message is never shown twice. Each goes away after 6 seconds, but not while
  the pointer or the keyboard focus is on it.
- **Without JavaScript** there are no toasts, so `AddToCartButton` puts its message in a `<noscript>`.

### Accounts (`features/auth`)

- **Session:** after `signIn` or `signUp`, the Server Action stores the API's tokens in two cookies, `access` (15 minutes)
  and `refresh` (7 days) (`lib/session.ts`: `httpOnly`, `SameSite=Lax`, `Secure` in production). `postGraphql` sends the
  access token as `Authorization: Bearer <accessToken>`. Browser JavaScript never sees either.
- **Renewing:** `proxy.ts` runs before every page and Server Action. If the access cookie is gone and the refresh cookie isn't,
  it gets a new pair, for the page that renders now and for the browser. If the API is down, the cookies stay.
- **Who is signed in:** `getCurrentUser()` asks the API (`me`), once per request (React `cache`).
- **Change password:** the API ends every sign-in, this one too, and answers new tokens, which the action saves in the cookies.
- **Failed sign-in:** one message above the button; the email stays, the password doesn't. The forms work without
  JavaScript.
- **`?next=`:** `getSafePath` accepts only a path on this site; anything else becomes the home page.
- **Pages that need an account** (`/profile`, `/cart`, `/checkout`, `/orders`, `/orders/<id>`) start with `requireSignIn(path)`; Server Actions use
  `redirectIfSignedOut`. Both go to `/sign-in?next=<path>`. From `Add to cart`, that is the product page.
- **Profile icon** (`AccountMenu`): a native `popover`, so it opens without JavaScript, closes on `Escape` or a click
  outside, and returns focus. Only closing it after a link is our code, because the header outlives the page change.
- **Sign out:** ends the refresh token in the API and deletes both cookies. If the API is down, the cookies still go.

### Store staff (`features/walkIns`, `app/walk-ins`)

- **Who is being served:** the bar under the header (`WalkInBar`) shows it on every page except `/walk-ins`, for store staff only.
  `Switch` changes the customer without leaving the page (`SwitchMenu`). The choice is a
  cookie on that device (`lib/session.ts`), so two tills serve different people. `postGraphql` sends it as `Walk-In-Id`.
- **Nobody chosen yet:** `Add to cart`, the cart and checkout go to `/walk-ins?next=…` and come back afterwards.
- **`/walk-ins`:** a form for the next customer beside a card for everyone in the store, in the order they came in. The one being
  served is outlined and keeps their place. An arrival on an earlier day shows its date: probably one that was never closed.
- **Checkout** (`StoreCheckout`) shows the amount to collect in large type and asks for no address: staff take the payment and press `Complete sale`, or choose an online payment.
- **Orders** (`/orders`): from 64rem, the list is on the left and one order on the right: the chosen one (`?order=<id>`), else the newest. It is
  `sticky`, so it stays in view while the list scrolls. Below 64rem only one of the two shows. `/orders/<id>` is the same order as a whole
  page, also right after ordering. `OrderDetails` arranges itself with a container query, by the space it gets.
- **`overflow-x: clip` in `globals.css`,** not `hidden`: with `hidden`, the body becomes its own scroll box and `sticky` stops working.
- **Shared login:** `/orders` is called `Store orders` and shows the customer's name on each sale.

### Payments (`features/payments`, `app/orders/[id]/pay`)

- **Checkout:** `PaymentPicker` lists what the API offers, and the button says what happens: `Place order` or `Pay ₹649.00`. Without
  anything to pay (gift card) there is no choice to make.
- **After ordering,** `openPayment` starts the payment and goes to `/orders/<id>/pay`. If the gateway doesn't answer, the buyer lands on
  the order, never on a failed checkout: the order exists.
- **An order that waits** shows `PayPanel`: the amount, until when the items are kept, and every way to pay it, cash too.
- **`DemoGateway`** stands in for a bank's page: pay, fail or leave.
- **Admin and sales:** the orders table shows how each order was paid, and offers no next step for an unpaid one. `/analytics` has
  `How it was paid`.

### Coupons and gift cards (`features/discounts`, `features/giftCards`)

- **One box in the cart** (`DiscountBox`). More than 12 characters is a gift card, so a mistyped code still gets the right message. A second main coupon shows `Use … instead` rather than an error only.
- **One list of amounts** (`TotalLines`) for the cart, checkout, order and sale pages, so they always look the same.
- **No surprise at checkout:** the form sends the amount to pay on the screen. If it changed, the API refuses, and the page shows the new
  total with the reason.
- **New gift card:** its code is shown once with `Copy code` (`CopyButton`, also used for sign-in details).
- **Orders to deliver:** the admin's list shows what is left to collect when a gift card paid a part.
- **Admin form:** dates are whole Indian days (`utils/indianDay.ts`), and `Last day` is included.

### Sales reports (`features/analytics`, `app/analytics`)

- **Access:** `requireReportsPage`: admin and analytics accounts; everyone else gets a real 404. Analytics accounts land here
  after signing in, and store staff on `/walk-ins` (`getStartPage`), unless they were on their way to another page.
- **The chart** is plain HTML columns, no chart library. Pointing, tapping or the arrow keys choose a day, which is shown in a
  fixed line above it, so nothing floats off a phone's screen. The same numbers are in a table under it.

### Admin (`features/admin`, `app/admin`)

- **Access:** every page starts with `requireAdminPage(path)`: guests go to sign in, customers get a real 404. The tab title
  (`getAdminMetadata`) and the menu (`app/admin/layout.tsx`) also appear only for an admin. That only decides what to
  show; the API checks the role on every operation.
- **Line under the current tab** (`useSlidingLine`): measured before the browser paints (`useLayoutEffect`), and again when the links wrap.
  Until JavaScript runs, a normal border shows the tab.
- **No `loading.tsx` there:** it would start streaming before the check, and a customer would get status 200. Each page
  puts `<Suspense>` around its table instead. `app/admin/error.tsx` shows `Try again`.
- **Product form:** `parseProductForm` checks everything typed and gives each field its own message; the first wrong field
  gets focus and the typed values stay. `parsePrice` turns `1,299.50` into paise without decimal maths.
- **Pictures:** `ProductImage` lets Next.js resize only our own pictures (`/images/…`). Any other link loads as it is, so our server
  never fetches an address someone typed in.
- **Accounts** (`features/staff`): one form makes a store login, an analytics account or a customer, and `Reset password` opens a
  native `<dialog>`. The password lives only in that component: it is shown once with `Copy sign-in details`, then forgotten.
- **Stores:** turning a store off asks first,
  because it stops people in the middle of their work.
- **Export** (`ExportOrders`): downloads every order that the filters show, with progress and `Cancel`. It counts lines as they arrive
  (`utils/downloadCsv.ts`) and saves the file only when it is complete. It goes on while the admin pages or filters.
- **Files from the API:** the browser never calls the API, so `app/admin/orders/export/route.ts` and `app/orders/[id]/invoice/route.ts` pass
  them on (`lib/apiFile.ts`).
- **Tables** become cards below 64rem (`styles/shared.module.css`).

## Design

Theme, tokens and component variants: [design.md](design.md). Components use tokens only, never raw
colours or sizes.

## Tests

- Run once: `npm run test -w web` (or `npm run test` from the root for API and web). One file:
  `npx vitest run money` from `apps/web`; watch mode: `npx vitest` from `apps/web`.
- Files live next to the code: `money.ts` → `money.test.ts`. Config: `apps/web/vitest.config.ts`.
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
