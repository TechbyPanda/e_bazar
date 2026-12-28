# M20 — Access and refresh tokens

Status: approved
Requested: 2026-12-28 · "did you implement authorization with refresh token concept, where we are storing the refresh token in our DB"

## Goal

Replace the single 7-day session token with a short-lived access token and a refresh token that changes on every use, so
a stolen token is useful for minutes and a stolen refresh token is noticed.

## Outcomes (what the user checks)

- [ ] Signing in sets two cookies, `access` (15 minutes) and `refresh` (7 days), both hidden from browser JavaScript.
- [ ] After 15 minutes the next page still opens signed in, without asking for the password, and both cookies have changed.
- [ ] Using an old refresh token again, more than 30 seconds after it was replaced, signs that login out.
- [ ] Two tabs refreshing at the same moment both stay signed in.
- [ ] After `Sign out`, the refresh token no longer works.

## API contract

- `signIn` and `signUp` return `AuthPayload { user, accessToken, accessExpiresAt, refreshToken, refreshExpiresAt }`.
- `refreshSession(refreshToken: String!): AuthPayload!`; an unknown, expired or reused token → `UNAUTHENTICATED`.
- `signOut(refreshToken: String!): Boolean!` ends the whole login.
- Other operations: `Authorization: Bearer <access token>`. An expired one counts as a guest.

## Screens

None new. A guest, a customer and an admin see the same as today.

## Data changes

`sessions` becomes `refreshtokens`: `tokenHash` (unique), `familyId` (one per sign-in), `userId`, `replacedAt`, `expiresAt`
(MongoDB deletes it after that). Old sessions stop working, so everyone signs in once more.

## Out of scope (→ docs/later.md)

- A list of signed-in devices and `Sign out everywhere`.
- Blocking an access token before it expires.

## Decisions

- **Access token: a JWT** (HS256, `jose`) holding only the user's id. The API still reads the user from the database, so
  removing someone's admin role works at once.
- **Trade-off:** a stolen access token still works for up to 15 minutes after signing out. Today that is 0.
- **30 seconds of grace** for a refresh token that was just replaced: Next.js loads several things at once, and two of them
  can refresh together. Without it, normal use would look like theft.
- **Refreshing happens in `apps/web/proxy.ts`,** because a page can't set cookies while it renders. Works without JavaScript.
- **If the API is down during a refresh,** the cookies stay, so a restart doesn't sign people out.
- **New required setting `JWT_SECRET`** (at least 32 characters). No default, so a public secret can't reach production.

## Open questions

- None.

## Tickets

### T1 — Tokens in the API

- **Status:** todo
- **Skill:** node-ts
- **Goal:** Sign in, refresh and sign out work over GraphQL.
- **Where:** `modules/auth/*`, `graphql/context.ts`, `config/env.ts`, `.env.example`
- **Follow:** `modules/auth/auth.service.ts`
- **Done when:** tests cover refresh, reuse after and within 30 seconds, expiry, sign out, and a forged token

### T2 — The web refreshes by itself

- **Status:** todo
- **Skill:** react-ts
- **Goal:** Shoppers never notice the 15-minute limit.
- **Where:** `proxy.ts`, `lib/session.ts`, `lib/graphql.ts`, `features/auth/*`
- **Follow:** `lib/session.ts`
- **Done when:** the outcomes above pass in a browser with a short access time; interview notes and docs updated

## Changelog
