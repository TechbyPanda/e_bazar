# M26 — Security: attack it, then fix it

Status: approved
Requested: 2026-12-28 · "create some security vulnerabilities in my website which we can fix later on … learn ethical hacking in my particular project only"

## Goal

Learn the common web attacks by doing them on this project, on this computer only, then fix each one and prove the fix with a
test.

## Outcomes (what the user checks)

- [ ] `npm run lab` starts a small shop with holes on `127.0.0.1`. It can't be reached from another computer and refuses to
      start in production.
- [ ] Each lesson has: the goal, hints, the attack step by step, why it works, the fix, and a test that fails before the fix.
- [ ] The weak spots of the real shop are listed, attacked and closed (T3).
- [ ] The interview notes have a question for each attack, with links to the vulnerable and the fixed code.

## Lessons

| #   | Attack                        | In the lab                                                    | How the real shop prevents it               |
| --- | ----------------------------- | ------------------------------------------------------------- | ------------------------------------------- |
| 1   | NoSQL injection               | Sign in without a password                                    | Zod checks every input's type               |
| 2   | Broken access control (IDOR)  | Read another customer's order by its id                       | The owner is part of the database query     |
| 3   | Stored XSS                    | A product description runs a script in someone else's browser | React escapes text; `httpOnly` cookies      |
| 4   | CSRF                          | Another page changes your cart                                | `SameSite=Lax`, Server Actions check origin |
| 5   | Mass assignment               | Sign up as an admin by adding `role`                          | Strict schemas refuse unknown fields        |
| 6   | Trusting the browser's price  | Buy a ₹1,000 product for ₹1                                   | Prices are read from the database           |
| 7   | Race condition                | Spend one gift card twice                                     | Conditional updates in a transaction        |
| 8   | Weak JWT                      | Forge a token with a guessable secret                         | Long secret, one allowed algorithm          |
| 9   | Open redirect                 | A sign-in link that ends on a fake site                       | `getSafePath`                               |
| 10  | SSRF                          | An image link that makes the server read an internal address  | Allowed image hosts only                    |
| 11  | Password guessing             | Try common passwords against the demo account                 | **Not prevented yet: T3**                   |
| 12  | Too expensive GraphQL queries | One request that asks for thousands of things                 | **Not prevented yet: T3**                   |

## API contract

The lab has its own small routes. The real API changes only in T3: too many attempts → `TOO_MANY_REQUESTS`.

## Screens

The lab has a plain page per lesson. In the real shop, sign-in says how long to wait after too many attempts, for everyone.

## Data changes

The lab uses its own database, `e_bazar_lab`, filled with invented people. It never reads the shop's database.

## Out of scope (→ docs/later.md)

- Attacking any site, server or network other than this lab and this shop on this computer: without written permission that is
  a crime, also for practice.
- Attacks that overload a machine, malware, and hiding traces.

## Decisions

- **The holes live in a separate app** (`apps/security-lab`), not in the shop. Otherwise one forgotten hole goes online with it,
  and an interviewer reading the shop's code sees insecure code without the explanation.
- **Vulnerable and fixed versions side by side,** so the difference is a few lines that can be shown in an interview.
- **Built after the features,** because lessons 7 and 8 use gift cards and JWTs.
- **The user attacks first:** the solution is in a separate file, and hints come before it.

## Tickets

### T1 — The lab and lessons 1–6

- **Status:** todo
- **Skill:** node-ts
- **Goal:** Six attacks work in the lab, and their fixed versions stop them.
- **Where:** `apps/security-lab/*`, `docs/security/*`
- **Follow:** `apps/api/src/app.ts`
- **Done when:** a test per lesson shows the attack working on one version and failing on the other

### T2 — Lessons 7–10

- **Status:** todo
- **Skill:** node-ts
- **Goal:** The harder attacks.
- **Where:** `apps/security-lab/*`, `docs/security/*`
- **Follow:** T1
- **Done when:** as T1

### T3 — Attack the real shop and close its gaps

- **Status:** todo
- **Skill:** node-ts + react-ts
- **Goal:** Lessons 11 and 12 fail against the real shop.
- **Where:** `modules/auth/*` (attempt limits in Redis), `graphql/schema.ts` (query limits), `next.config` (security headers),
  `docs/security/report.md`
- **Follow:** `node-ts/production.md`
- **Done when:** tests prove both limits; the report lists what was tried, what was found and what was fixed

## Changelog
