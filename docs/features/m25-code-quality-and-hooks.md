# M25 — Simpler code and more React hooks

Status: approved
Requested: 2026-12-28 · "use layout effect and other hooks, use context, use reducer, and improve my code quality … simple code which can be understood by everyone"

## Goal

The code reads easily for someone new, and each important React hook is used in a place that really needs it, so it can be
explained in an interview.

## Outcomes (what the user checks)

- [x] Actions such as `Add to cart` show a small message (toast) that disappears by itself and is read out by screen readers.
- [x] The line under the current admin tab slides to the tab that is clicked, without a flicker.
- [x] Changing a quantity in the cart shows at once and goes back if the API refuses it.
- [ ] A written review lists what was hard to read, what changed and why, with links to the official guides behind it.
- [ ] The interview notes have one question per hook: when to use it, when not to, and where it is in this project.

## API contract

None.

## Screens

Toasts appear at the bottom on a phone and top right on a wide screen, for a guest, a signed-in user, staff and an admin alike.
No other screen changes its look.

## Data changes

None.

## Out of scope (→ docs/later.md)

- Redux or another state library. Hooks that would only be there to show them.

## Decisions

| Hook                       | Where it is really needed                                                              |
| -------------------------- | -------------------------------------------------------------------------------------- |
| `useContext`, `useReducer` | Toasts: any component can add one; the reducer holds the rules (add, remove, limit)    |
| `useLayoutEffect`          | The sliding line: its position must be measured before the screen is painted           |
| `useOptimistic`            | Cart quantity                                                                          |
| `useId`                    | Linking labels, hints and errors in form fields                                        |
| Already used               | `useState`, `useEffect`, `useRef`, `useTransition`, `useActionState`, and custom hooks |

- **Review against official guides** (react.dev, nextjs.org, graphql.org, Node.js, OWASP), not random blog posts. A rule is
  followed only if it makes this code clearer.
- **Behaviour must not change** in the review ticket: the existing tests stay as they are and must pass.

## Tickets

### T1 — Toasts with `useContext` and `useReducer`

- **Status:** done (2026-12-29)
- **Skill:** react-ts
- **Goal:** One place shows short messages from anywhere.
- **Where:** `components/ui/Toast/*`, `app/layout.tsx`, `AddToCartButton`
- **Follow:** `react-ts/ui.md`
- **Done when:** outcome 1; tests for the reducer

### T2 — `useLayoutEffect`, `useOptimistic` and `useId`

- **Status:** done (2026-12-29)
- **Skill:** react-ts
- **Goal:** Outcomes 2 and 3 work, and form fields use `useId`.
- **Where:** `AdminNav`, `CartItemRow`, `FieldShell`
- **Follow:** `features/products/hooks`
- **Done when:** outcomes 2–3, also with reduced motion and a slow API

### T3 — Readability review

- **Status:** todo
- **Skill:** node-ts + react-ts
- **Goal:** A new developer understands each module without help.
- **Where:** all of `apps/api/src` and `apps/web`, one commit per module; findings in `docs/code-review.md`
- **Follow:** the official guides above
- **Done when:** outcomes 4–5; rules that proved useful are proposed for the skills

## Changelog

- 2026-12-29 (T2): `FieldShell` already used `useId`, so nothing changed there.
