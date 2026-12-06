# <Feature name>

Status: draft | approved | in-progress | done
Requested: <date> · <the user's request, in their words>

## Goal
<One or two sentences: who can do what, and why it matters.>

## Acceptance criteria
- [ ] <Checkable statement of behaviour a user or test can verify>
- [ ] <Include the failure cases: wrong input, no permission, not found, duplicate, empty state>

## API contract
`<METHOD> /api/v1/<path>`
- Request: `{ ... }` (unknown keys rejected)
- `2xx` → `{ ... }`
- `4xx` → <which codes, when, and the message>

## Screens
<One block per new or changed screen: purpose, primary action, data, states, responsive, ASCII wireframe
(format in ui-questions.md). "None" if the feature has no UI.>

## Data changes
<New fields/collections/tables, indexes, migrations. "None" if none.>

## Edge cases
- <Concurrency, limits, very long input, expired session, ...>

## Out of scope
- <What this feature deliberately does NOT do, and where it would go instead>

## Decisions
- <Choice made without asking, and why> (so nobody has to re-decide it)

## Open questions
- <Anything still undecided. Empty before status becomes approved.>

## Tickets

### T1 — <Short name>
- **Status:** todo | in-progress | done
- **Skill:** node-ts | react-ts
- **Read:** <reference files from the skill map, e.g. react-ts/ui.md, react-ts/testing.md; or —>
- **Depends on:** — | T<n>
- **Goal:** <One sentence: the outcome when this ticket is done.>
- **Where:** <Exact files to change or create. Nothing else may change.>
- **Follow:** <Existing file whose pattern to copy, e.g. modules/tasks/task.routes.ts>
- **Constraints:** <Rules specific to this ticket: defaults, limits, reuse X, keep Y unchanged.>
- **Out of scope:** <What NOT to touch here (other routes, refactors, renames, formatting).>
- **Done when:**
  - [ ] <Acceptance criteria this ticket delivers, as checkable statements>
  - [ ] Tests: <named tests added or updated, including one failure case>
  - [ ] Docs: <`docs/backend/api/<resource>.md`, area README or root README updated, or "none needed">
  - [ ] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket done, and wait.

## Changelog
- <date> — <What changed in the spec during the build, and why>
