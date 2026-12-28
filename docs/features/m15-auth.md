# M15 — Sign up, sign in and roles

Status: in progress
Requested: 2026-12-28 · "login authentication is pending, authorization is pending … they're going to be different roles"

Mode: careful (accounts and access): a test per outcome.

## Goal

Shoppers have their own account, cart and orders instead of sharing one demo buyer, and the shop knows who is an
admin, so M16 can build the dashboard on it.

## Outcomes (what the user checks)

- [ ] `/sign-up` creates an account and signs you in; an email already in use shows a clear message
- [ ] `/sign-in` works; a wrong email and a wrong password show the same message
- [ ] You stay signed in after closing the browser (7 days); `Sign out` ends it on the server too
- [ ] `Add to cart`, `/cart` and `/checkout` ask a guest to sign in, then bring them back to where they were
- [ ] Two accounts have separate carts, and neither can open the other's order
- [ ] A customer calling an admin-only operation gets `FORBIDDEN`; signing up can never create an admin

## API contract

```graphql
enum Role { CUSTOMER ADMIN }
type User { id: ID! name: String! email: String! role: Role! phone: String address: String }
type AuthResult { user: User! token: String! expiresAt: String! }

type Query { me: User }                     # null when not signed in
type Mutation {
  signUp(input: { name, email, password }): AuthResult!   # EMAIL_TAKEN, VALIDATION_ERROR
  signIn(input: { email, password }): AuthResult!         # INVALID_CREDENTIALS
  signOut: Boolean!
}
```

New codes: `INVALID_CREDENTIALS` (401), `FORBIDDEN` (403), `EMAIL_TAKEN` (409). Password: 8–128 characters. Requests
carry `Authorization: Bearer <token>`.

## Screens

- **`/sign-in`:** email, password, `Sign in`; link to sign up. One error message above the button; the email is kept.
- **`/sign-up`:** name, email, password (with its rule), `Create account`; link to sign in.
- **Navbar:** guest: `Sign in`. Signed in: the first name and `Sign out`. Also fixes the cut-off at 360px.

## Data changes

- `users`: add `passwordHash` (never read except to check a password) and `role`; `phone` and `address` become optional.
- `sessions` (new): hash of the token, user id, `expiresAt` (MongoDB deletes expired ones).

## Out of scope (→ docs/later.md)

- Forgot password, email verification, Google sign-in, changing details, guest cart
- Limiting sign-in attempts: **needed before the shop is public**

## Decisions

- **Sessions in the database, not JWT:** signing out or removing a user works immediately. Cost: one small read per
  request. (Roadmap: httpOnly cookie session.)
- **The cookie belongs to the web app:** Next.js stores the token in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in
  production) and forwards it to the API. Browser JavaScript never sees it.
- **Only a hash of the token is stored,** so a leaked database can't be used to sign in.
- **Passwords use scrypt**, built into Node, so no new dependency.
- **Roles are checked in the API.** Hiding a link in the web app is only for convenience.
- **One admin, made by a command** (`npm run create-admin -w api`, from settings), never through sign-up. The seed adds a
  demo customer and a demo admin for local use only.
- **After signing in, only paths inside our site are followed,** so a crafted link can't send people elsewhere.

## Open questions

- None

## Tickets

### T1 — Accounts and sessions in the API

- **Status:** done · **Skill:** node-ts
- **Goal:** sign up, sign in, sign out and `me` work in GraphiQL; the seed has a customer and an admin.
- **Where:** `modules/auth/` (new), `modules/users/`, `graphql/context.ts`, `errors/`, `db/seed.ts`, `db/createAdmin.ts`
- **Follow:** `modules/orders/`
- **Done when:** tests cover duplicate email, wrong password, expired and signed-out sessions, and a sign-up that tries to set a role

### T2 — Sign-up, sign-in and sign-out pages

- **Status:** done · **Skill:** react-ts
- **Goal:** a person can create an account, sign in and out, and the navbar shows it.
- **Where:** `features/auth/` (new), `app/sign-in`, `app/sign-up`, `lib/graphql.ts`, `Navbar`
- **Follow:** `features/checkout/` (Server Action + form)
- **Done when:** outcomes 1–3 work in the browser

### T3 — Everyone has their own cart and orders

- **Status:** todo · **Skill:** node-ts + react-ts
- **Goal:** the demo buyer is gone; guests are asked to sign in and come back.
- **Where:** `modules/cart`, `modules/orders`, `users.service.ts` (`requireUser`, `requireAdmin`), cart, checkout and order pages
- **Follow:** `findOrderForUser` (the owner is part of the query)
- **Done when:** outcomes 4–6 work, with a test that one user can't read another's cart or order

## Changelog
