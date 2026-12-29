# Later

Shortcuts taken to ship a first version, and work deliberately deferred. Launch features come first; pick
items from here once the shop works end to end (list → detail → cart → checkout).

Each code shortcut is also marked in the code with `// LATER: <what>`; search for `LATER:` to find them.
When an item is done, delete its line.

## Tooling and CI (from M13)

- ESLint checks no TypeScript: `packages/eslint-config` has no `files` pattern for `.ts`/`.tsx`, so
  `npm run lint` only lints `.js` config files. Worth fixing early: it is a real gap in the checks.
- Confirm CI's cancel-in-progress works (configured in `.github/workflows/ci.yml`, never observed).
- Turborepo remote cache / `--affected` runs if CI gets slow; Dependabot, `npm audit`, CodeQL; E2E tests;
  deploys (CD).

## Products (from M9–M12)

- The home page's loading skeleton shows 8 cards for a 12-card page (`ProductGridSkeleton`).
- Real 404 status for unknown product ids (today a soft 404: 200 + `noindex`, to keep the loading state).
- Per-product page titles and SEO; cursor pagination if lists get large.

## Search

- Without JavaScript, search results show but the plain lists (`/`, `/products`) and often a product's page stay on their loading skeleton:
  `<Suspense>` and `loading.tsx` stream them as hidden HTML that a script reveals (`app/products/page.tsx`).
- Search reads every product: a case-insensitive "contains" regex can't narrow down an index
  (`products.repository.ts`). Fine at 30 products (2 ms). Revisit at about 10,000 products, or when a search
  takes over 200 ms; then use Atlas Search (word matching, typo tolerance), not a `$text` index, which misses
  parts of words.
- Ignore accents when matching names, so "é" matches "e" (`products.repository.ts`).

## API

- REST and GraphQL are both kept for products; new features are GraphQL only. Decide later whether to drop
  the REST product routes or keep them in step.

## Accounts (from M15)

- **Before the site is public:** limit repeated sign-in and sign-up attempts, per account and per address
  (`auth.service.ts`). Today a password can be guessed without a limit.
- A list of signed-in devices with `Sign out everywhere`; ending an access token before its 15 minutes are over.
- Forgot password, email verification, Google sign-in; changing a name or email.
- A cart for guests, merged into their own when they sign in.

## Admin (from M16)

- Upload pictures instead of pasting links (storage such as Cloudinary or S3); today a linked picture can disappear.
- Before the site is public: show the photo credits on a page (their licences ask for it), or use your own photos.
- Delete products, cancel or refund orders, many sellers (M17).
- Admin and analytics accounts can't be turned off on the page yet; a second admin is made with `npm run create-admin`.
- Export customers as CSV; choose dates and columns for the orders export.
- A record of who changed stock, prices, orders and passwords.

## Stores and walk-ins (from M22)

- Stock per store: all stores and the website share one stock number.
- A login per staff member (an order shows the store, not the person), shifts, returns in the store.
- Linking a walk-in to an online account with the same phone number: anyone could type any number.
- Closing forgotten walk-ins automatically.

## Coupons and gift cards (from M23)

- **Before the site is public:** limit wrong codes per account, so nobody can guess them (`cart.service.ts`).
- Coupons once per customer, for one product or category, or applied automatically.
- Pages for the admin's coupon and gift card lists, once there are hundreds.
- Selling gift cards, sending them by email, topping them up; a page with a card's payments (`giftcardentries` has them).
- Give a coupon's use and a gift card's money back when an order is cancelled (orders can't be cancelled yet).
- A very popular limited coupon makes orders wait for each other, because each one updates the same document.

## Invoices, emails and the worker (from M21)

- **Before the site is public:** a real email provider (`SMTP_URL`, `MAIL_FROM`), and check that addresses belong to the person.
- A GST tax invoice: GSTIN, tax lines, numbers in sequence. Today's invoice is a simple one with the order's id.
- `Send again`, and an email when an order ships.
- Hindi product names in the PDF: Roboto has no Hindi letters.
- A warning when invoices stay unsent; after two days the worker stops trying.
- Redis for caching, and for limiting sign-in attempts.

## Payments (from M24)

- Refunds from the admin page, saved cards, instalments, real (live) payments.
- An order paid completely by gift card counts as cash in `How it was paid`.
- While a gateway doesn't answer, its unpaid orders keep their stock, because the last look can't be done. Give up after a day.
- A countdown on an order that waits for payment; today it shows the time until which the items are kept.

## Cart, checkout and orders (from M14)

- Tell the shopper when a product in their cart was removed or its price changed (the line is skipped today).
- Checkout: field-by-field error messages (today the browser's required/pattern checks and one API
  message); structured address (city, state, pincode); save the edited address back to the user.
- Tax, shipping fee; cancel an order.
- Loading pages (`loading.tsx`) for `/cart`, `/checkout`, `/orders` and `/profile`.
- One shared not-found component (orders copy the product one's styles).
- Tests for the API's remaining error paths.

## Found in the code review (M25)

- A cart worth more than about ₹2 crore (22 or more of the most expensive lines) can't be shown: the amount is too big for a GraphQL
  `Int`. Limit the cart's total before that.
- The same product added twice at the very same moment can count once (`addToCart` in `cart.service.ts`).
- Two tabs that press `Pay` at the same moment make two payments. If both are paid, one is refunded.
- Before the site is public: one request can hold many `signIn` calls, so a limit has to count sign-ins, not requests (M26).
