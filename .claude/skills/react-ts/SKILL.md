---
name: react-ts
description: How to build and self-review React / Next.js + TypeScript code in any setup (React Query, RTK Query, SWR or fetch; CSS Modules, Tailwind or CSS-in-JS). Principles, working method, folder structure, component/hook/API rules and a pre-PR checklist. Use whenever you write or change a React component, hook, data-fetching call, form, validation or type, and again before finishing a task, self-reviewing a diff, or opening a PR — even if the user doesn't mention "conventions" or "review".
---

# React + TypeScript: how we build

You're joining a team that will read, change and debug your code long after you've moved on. Write for
that reader. These rules exist because the same review comments kept coming back; each one has a reason,
and when you meet a case the rules don't cover, the principles decide.

## 1. Principles

1. **Simple.** The most boring solution that works. No abstraction until a second real use needs it.
2. **Minimal.** Change only what the task needs. A reviewer should see the task in the diff, nothing else.
3. **Clear.** Someone new can read a file top to bottom and know what it does without asking you.
4. **Structured to scale.** Everything has one obvious home, so the 50th feature looks like the 1st.
5. **Testable.** Every function does one job, takes inputs and returns outputs, so it can be tested alone.
6. **Good to use.** Code that works isn't finished until the screen is clean and obvious to the person using it.
   Decide what they need, and where they'd look for it, before writing the component ([ui.md](ui.md), section 0).

When they conflict: **correct and secure > consistent with the repo > simple > this skill.**
Project guidelines (`CLAUDE.md`, `.claude/*.md`, `CONTRIBUTING.md`) override this skill.

## 2. How to work

1. **Understand.** Restate the task in one sentence. Read two or three similar existing features and
   `package.json` (React/Next version, data library, styling, class-merge helper). Match what you find.
2. **Plan.** List the files you'll touch and what each change is. If that list surprises you, stop and ask.
3. **Build the smallest slice** that works end to end, then add the next piece. Run it often.
4. **Verify.** Type-check, lint and tests pass; click through the happy path and one failure path.
5. **Self-review** the diff against **Before you finish** as if someone else wrote it.

**Ask** before: adding a dependency, changing shared code (API client, `components/ui`, base config),
building new API plumbing, or when the requirement has two reasonable readings.
**Decide yourself** on everything else; mention non-obvious choices in the PR description.

**Scope:** apply these rules to the code you write or touch. If you notice an old problem elsewhere,
note it in the PR or a ticket. Don't fix it in the same PR.

## 3. Code style

- **One paradigm: function components, hooks and plain functions.** No class components or service/store
  classes. The only classes allowed are where the platform requires one:
  - error types (`class ApiError extends Error`), because `instanceof` and stack traces need it; keep
    them data-only.
  - an error boundary. Prefer the framework's (`error.tsx`) or one shared component, never one per feature.
  A legacy class-based repo stays class-based in the files you touch; don't convert others.
- **One function, one job.** If its name needs "and", split it. Past ~30 lines or 3 levels of nesting,
  extract a named helper.
- **Pure where possible.** Validation, formatting and mapping are plain functions outside components:
  values in, values out, no React, no fetch. They are what you unit-test. A helper that uses no props or
  state goes **outside** the component (next to module constants or in a helpers file), so it isn't
  recreated on every render.
- **Names say intent:** `handleSave`, `validateSignIn`, `toSignInPayload`, `isOverdue`. Components
  `PascalCase`, hooks `useX` (and only hooks start with `use`), constants `UPPER_SNAKE_CASE`.
- **No magic values.** Messages, limits, option lists and keys live in constants files.
- **Comments say why, never what.** Delete dead code; don't comment it out.
- **Named exports**; `export default` only where the framework requires it (`page.tsx`, `layout.tsx`).
- **Imports:** `@/` across folders, `./` within a folder, never `../../`.

## 4. Folder structure

**New project**, use this feature-first layout (it mirrors a backend's `modules/<feature>/`):

```
app/                        Routing only: page.tsx = metadata + render ONE page component. No hooks.
components/ui/<Name>/       Generic UI used by 2+ features (Button, FormField). No API calls.
features/<feature>/
  components/<Name>/        <Name>.tsx (+ <Name>.module.css). One component per folder.
    <Name>Page/             "use client" page component: picks hooks, handles redirects, lays out.
  hooks/use<Thing>.ts       Queries, mutations and feature state.
  <feature>.service.ts      Plain async API calls: URL + payload in, typed data out. No React.
  <feature>.types.ts        API payloads, form values, unions for fixed values.
  <feature>.constants.ts    Limits, messages, options.
  <feature>.validation.ts   Pure validation functions.
constants/                  App-wide only: api.ts (endpoints), routes.ts, queryKeys.ts.
lib/apiClient.ts            The ONLY place that knows the backend's error shape; returns one typed error.
```

Data flows one way: `page.tsx → <Feature>Page → hook → service → apiClient`. Forms get data and callbacks
as props and never import hooks, services or the router.

**Existing project with another layout:** follow it, and don't restructure it in a feature PR. But each
concern must still have exactly **one** home. If one is missing, create it where it fits the repo's pattern:

| Concern | One home | Never |
|---|---|---|
| API calls | Service / data-layer functions | `fetch`/`axios` inside components |
| Server state | Hooks around the data library | Responses copied into `useState` via `useEffect` |
| Validation | Pure functions or a schema per form | Checks written inline in handlers or JSX |
| Constants | Feature constants file; app-wide `constants/` | Inline strings and numbers |
| API errors | One client mapping failures to one typed error | Components parsing error JSON |
| Types | Feature types file | The same shape typed twice |

**Where does it go?** Used by one feature → inside that feature. Used by two or more → move it up.
One file-naming rule per repo (`task.service.ts` or `tasks.service.ts`, not both). No empty placeholder files.

## 5. Components and state

- **Before building or restyling any screen or component, read [ui.md](ui.md)** in this skill's folder:
  HTML, accessibility, CSS, design tokens, UX rules and the visual check. A new screen with no spec and no
  answers about its users, data, actions and states: ask first, don't design from a one-line request.
- **Reuse before you build.** Search `components/ui`, `shared/` or the design system first, and use what
  exists even if it differs slightly from the mock. Ask before building a parallel component.
- A component does one thing. When a second feature (a new tab, a new panel) grows inside it, extract it
  into its own component with only the props it needs and its own empty/loading state.
- **One source of truth.** Store the minimum; derive the rest during render. Server data lives in the data
  library's cache, never copied into `useState`.
- State lives in the component that owns it. Lift it only when two components share it.
- Complex state (several related values, rules driven by API responses) goes in a custom hook, not the
  component body.
- **Every `useEffect` needs a reason** that derived state, an event handler or memoization can't cover.
  Never use one to sync two states. Keep dependency arrays accurate and stable: no objects or functions
  recreated on every render (memoize them or move them out of the component). A function the effect calls
  (e.g. `fetchData`) is wrapped in `useCallback` with its real deps, and the effect lists that function,
  not the values it reads:

  ```ts
  const fetchData = useCallback(async () => { ... }, [token, page]);
  useEffect(() => { fetchData(); }, [fetchData]);
  ```
- Pass only the props a component needs, named for their purpose (`onSave`, `isSubmitting`), not their
  implementation.
- Options are `{ label, value }[]`; state holds the stable `value`, never the label (labels change).
- Show API values as they come. Don't invent derived UI nobody asked for.
- JSX stays declarative: no nested ternaries, no business logic. Extract a helper or a component.
- A class string repeated on several elements → one named constant (merged with `cn`/`clsx`), or a shared
  CSS Module class.

## 6. Types

- Fixed value sets (status, type, unit) → string-literal unions, and label maps typed
  `Record<ThatUnion, string>` so a missing label is a compile error.
- Types match the real API. `?` only when the API can omit the field; `?.` only where `undefined` is
  really possible.
- No `any`. Use `unknown` and narrow, or leave a comment saying why.
- The same data read in two places goes through one helper, so both places read it the same way.

## 7. APIs

- Check whether an existing endpoint already returns the data before adding one.
- Reads are queries, writes are mutations. GET sends data as query params, never a body.
- Shape the response once (in the service, `select` or `transformResponse`); components get only what
  they need.
- Don't fire a request until its required args exist (`enabled: !!id` / `skip: !id`).
- Don't change the shared API client for one endpoint without agreement; everything goes through it.
- **No silent fallbacks.** Read the response in the shape the API actually returns. No "just in case"
  `||` / `??` (`data.items || data`, `total || items.length`, `totalPages || 1`): they hide a broken
  response, so the user sees wrong data and nobody learns something failed. A fallback is fine only when
  the API really can omit the value and the fallback is its correct meaning (e.g. `null` = "All stores").
- **Show errors to the user.** When a page's main data fails to load, say so in the UI (error state or the
  repo's toast), not only `console.error`. Hide what isn't safe to show (raw server errors, stack traces,
  internal ids) behind a short plain message, but never hide that something went wrong.
- Backend not ready → mock in its own `xxx.mock.ts`, used in exactly one place (`data ?? MOCK_DATA`) with a
  `// TODO: remove once backend sends <field>` comment. Removing it = delete the file + that line.

## 8. Testing

**Test first when the behaviour is known; code first when you're still discovering the shape.**

| Building | Order | The test checks |
|---|---|---|
| Validation, mappers, formatters | Test first | Input → output |
| Bug fix | Failing test first, always | It reproduces the bug, then passes |
| Hook | Code, then test | Calls the service; exposes loading / error / data |
| Form or component | Code (see it in the browser), then test | What the user sees and does |
| Page wiring (hooks + routing) | Code, then one integration test | The flow end to end |
| Spike / experiment | No test; delete it after | — |

- **Fast first (default, see `plan-feature`):** a first version needs new tests only for logic where a bug
  costs money or data (price formatting, cart totals): happy path + one failure. Existing tests must
  still pass. The table above is for careful mode and for logic that needs it.
- Never edit a test just to make it pass. A test that changes needs its own reason.
- **Before writing or fixing tests, read [testing.md](testing.md)** in this skill's folder: setup, naming,
  examples per layer, and how to debug a failure.
- Design for it: logic in pure functions (validation, mapping, formatting) gets plain unit tests, with no
  rendering needed.
- Components are tested by behaviour (Testing Library): what the user sees and does, not internal state or
  implementation details. Mock the network at the boundary (MSW or a mocked service), not hooks.
- Cover the unhappy paths: empty input, server error, loading, empty list.
- Every bug fix comes with a test that fails before the fix.

## Before you finish

Run `git diff <base-branch>` and read every line as the reviewer:

**Scope**
- [ ] Only what the task needed: no unrelated refactors, renames, formatting or line-ending changes.
- [ ] No `console.log`, debug code, unused imports, dead files, scratch/plan files, or leftover mocks.

**Structure and style**
- [ ] Each new file is where section 4 (or the repo's layout) puts it; each concern has one home.
- [ ] Function components and plain functions; classes only for error types / one error boundary.
- [ ] Every function does one job and has an intent-revealing name; no magic values.
- [ ] Reused existing components; nothing hand-rolled that the repo already has.

**Correctness**
- [ ] No redundant state; every `useEffect` justified; no state synced by effects.
- [ ] Fixed value sets are unions; no needless `?.`; no `any`.
- [ ] Loading, error and empty states handled; a failed main-data load is shown to the user.
- [ ] Checked as each kind of visitor (guest, signed-in user, admin): each sees only what they can use
  ([ui.md](ui.md), section 6).
- [ ] No "just in case" fallbacks on API data.
- [ ] Helpers that use no props/state live outside the component; functions an effect calls are in
  `useCallback`.

**Docs** (formats in `.claude/skills/DOCUMENTING.md`)
- [ ] New setting → `.env.example` and the README's run section.
- [ ] Stack, folder, page or settings changed → `docs/frontend/README.md`; design token or component
  variant → `docs/frontend/design.md`.
- [ ] Docs are updated once per feature, at its end; journal entries only when the user asks.
- [ ] No per-component docs: clear prop types and why-comments are enough.

**Proof**
- [ ] Type-check and lint pass (repo scripts, or `npx tsc --noEmit`); existing tests pass; new tests only
  for money/data logic (fast first).
- [ ] Shortcuts taken are marked `// LATER:` and listed in `docs/later.md`.
- [ ] Happy path and one failure path checked in the browser.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
- 2026-12-01: Docs change with the code: settings in `.env.example` + README, tokens in `docs/frontend/`,
  real problems in `docs/journal/` (why: lessons learned lived only in chat).
- 2026-12-28: When a ticket lists tests, write them, even in a first version; "fast first" only decides when the
  ticket says nothing about tests (why: the skill said to skip tests that the tickets required).
- 2026-12-28: Build the small things users expect together with the screen (`ui.md`, section 6), not as a later
  ticket (why: guests were shown a Cart link they couldn't use, and nothing showed which account was signed in).
- 2026-12-28: Before adding anything to a screen, decide where a user would look for it (`ui.md`, section 0) (why:
  every new link went into the header until it was crowded and shoppers saw an Admin link).
- 2026-12-29: Check at least one refusal that really reaches the server (sold out, price changed), not only the
  browser's own field checks (why: a required field stopped the form first, so a payment bug was missed).
- 2026-12-29: After a refused form, everything the user chose stays, and the button matches it. React resets a
  `<form action>` after its action, even radios and checkboxes kept in state, so submit those forms through
  `onSubmit` + `startTransition` (why: the choice fell back to cash while the button still said "Pay").
