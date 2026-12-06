---
name: plan-feature
description: Turn a feature request ("add authentication", "users can share tasks") into a reviewed one-page spec and small, ordered tickets in docs/features/<feature>.md, then build it one ticket at a time. Acts as product manager + tech lead; the node-ts / react-ts skills do the building. Use when the user asks to build, add or implement a feature that touches more than one file or layer, or says "plan", "spec", "tickets", or "do T<n>" / "next ticket". Not for one-file fixes or bugs.
---

# Plan a feature, then build it ticket by ticket

Rework happens when code is written on top of guesses. This skill moves every guess to the cheapest place
to fix it, a one-page plan the user reviews **before** any code exists. Each ticket is then a complete,
precise prompt, so the user never has to write one.

Two modes: **Plan** (steps 1–5, no code) and **Build** ("do T3", "next ticket").
Skip this skill for small, clear changes (one file, one behaviour): just do them.

## Plan mode

### 1. Understand before asking
- If a roadmap exists (`docs/roadmap.md`) and the user hasn't named what to build, ask which milestone is
  next. Never pick it, or its scope, by assumption.
- Restate the request in one sentence, the user-visible outcome.
- Read `CLAUDE.md`, the features nearest to this one, and the code the feature will touch. Note the
  patterns to copy (file paths), existing endpoints/components to reuse, and anything already half-built.
- Check `docs/features/` for an existing spec of this feature; extend it rather than starting a second one.

### 2. Ask only what you can't decide
- At most 5 questions, only where two reasonable readings lead to different code (scope, behaviour,
  data rules). Each with a recommended default, so the user can answer "defaults".
- Everything else, decide yourself and record it under **Decisions** in the spec.
- Ask with the question tool when available; never bury questions inside a long message.
- **If the feature adds or redesigns a screen, read [ui-questions.md](ui-questions.md)** and settle the UI
  questions too (purpose, data, actions, states, devices, design to match), up to 4 more questions.
  Never design a screen from a one-line request.

### 3. Write the spec
Create `docs/features/<feature-slug>.md` from [template.md](template.md). One page; be concrete.
- **Acceptance criteria** are checkable statements ("signing in with a wrong password shows 'Invalid email
  or password' and keeps the email filled"), never "works well". They become tests.
- **API contract** before UI: method, path, request, response, status codes, error shape.
- **Out of scope** is mandatory. It's what stops the feature from growing while it's being built.
- **Screens:** one block per new or changed screen, with an ASCII wireframe and every state (format in
  ui-questions.md). Frontend tickets point at their screen block.

### 4. Split into tickets
- A ticket is one layer of one thin slice: backend or frontend, about 1–3 files, finishable in one
  session. Too big if it needs more than ~3 files, two skills, or more than one short look to review.
- Every ticket ends with something the user can run and check themselves (a page that renders, an
  endpoint that answers, a test that passes), with the exact command or URL in **Done when**. The user
  checks it before the next ticket starts.
- Grow features in small steps: the simplest working version first (e.g. a static list), then each
  addition (error handling, validation, pagination) as its own ticket. Don't build later steps early.
- Order: data/contract first, then backend endpoint, then frontend that uses it, then the next slice.
  Each slice works end to end before the next begins. No "all backend, then all frontend".
- Every ticket uses the ticket format in the template, written as a full prompt: someone (or a fresh
  session) with only this file must be able to do it without asking anything.
- Tests go **in** the ticket that adds the behaviour (Done when), never in a separate "write tests" ticket.
- Docs go in the ticket too (`.claude/skills/DOCUMENTING.md`): a ticket that adds or changes an endpoint,
  request field, response shape or error code has "`docs/backend/api/` updated" in Done when; one that changes
  how to run or set up the app has "README updated". The milestone's last ticket checks the README is
  still accurate.
- A ticket that builds or changes a screen includes in Done when: matches the wireframe, every state
  handled, keyboard-usable, and checked in the browser (a screenshot when the user asks for one).

### Skill map: which skill and files each ticket uses
Every ticket names exactly one **Skill** and the reference files it must **Read** (paths relative to
`.claude/skills/`). Pick by what the ticket changes:

| The ticket changes… | Skill | Also read |
|---|---|---|
| API routes, validators, services, repositories, models, migrations | `node-ts` | — |
| …caching, queues, scheduled jobs, uploads, logging, health checks, shutdown, CI | `node-ts` | `node-ts/production.md` |
| Components, hooks, services, types, forms, validation (frontend) | `react-ts` | — |
| …a screen's layout, HTML, CSS, styling, UX | `react-ts` | `react-ts/ui.md` |
| …the app's look: theme, design tokens, component styles | `react-ts` | `react-ts/ui.md`, `react-ts/themes.md` |
| Any ticket that adds or changes tests (most do) | its skill | that skill's `testing.md` |
| A bug, error or failing test found while building | `debug` (then back to the ticket's skill) | — |

A ticket that needs two skills is two tickets. Planning itself, and any change to the spec, is `plan-feature`.

### 5. Stop for review
Show the user the file path, the Decisions, the open questions, and the ticket list (one line each).
Ask them to edit or approve. **Write no code in Plan mode.** Approval sets the spec status to `approved`.

## Build mode ("do T3", "next ticket")

1. Read the spec and the ticket. "Next ticket" = the first `todo` ticket whose dependencies are `done`.
   Refuse to start a ticket whose dependencies aren't done; say which ones are missing.
2. Mark it `in-progress`. Load the ticket's **Skill** and read every file in **Read** before writing code.
3. Do exactly the ticket: only the files in **Where**, copying the pattern in **Follow**, nothing from
   **Out of scope**.
4. **If the ticket turns out to be wrong** (missing file, contract doesn't work, hidden dependency): stop
   and propose the smallest spec change. Apply it to the spec, with a Changelog line, only after the user
   agrees. Never silently build something different from the spec.
5. Hit a bug or a failing check you can't explain in one look? Switch to the `debug` method, fix the cause,
   then come back to the ticket.
6. Verify every **Done when** line, including the repo's checks (type-check, lint, tests, build, and
   Prettier on the changed files).
7. Mark it `done`, tick its acceptance boxes, then **stop**: summarise the diff (files + one line each),
   note anything the next ticket should know, and name the next ticket. Don't start it unasked:
   "finish the rest" still means one ticket, then stop; only run tickets back to back when the user
   explicitly says to skip the checks.
8. If anything went wrong in this ticket that a rule would have prevented, propose that rule (see `.claude/skills/GROWING.md`).
   If it took real effort to work out, add a `docs/journal/` entry (see `.claude/skills/DOCUMENTING.md`).

One ticket per session works best: `/clear` between tickets is safe because the spec holds all the state.

## Rules
- The spec is the source of truth. If the user changes their mind mid-build, update the spec first, then
  the code.
- Don't put implementation detail in the spec that the skills already decide (folder layout, naming). Put
  only what is specific to this feature.
- Keep specs after the feature ships: they explain *why* the code is the way it is.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
- 2026-11-30: Tickets are about 1–3 files and each ends with something the user can run and check; ask
  which milestone is next instead of assuming (why: big tickets left no human checkpoint between steps).
- 2026-12-01: "Finish the rest" still means one ticket at a time with a stop for the user's check; run
  tickets back to back only when told to skip the checks (why: the user tested mid-install and saw a false failure).
- 2026-12-01: Every ticket's Done when includes Prettier on the changed files (`npx prettier --check <files>`)
  next to lint, type-check, tests and build (why: a touched file failed formatting unnoticed).
- 2026-12-01: Docs change with the code: API changes update `docs/backend/api/`, real problems get a
  `docs/journal/` entry (why: the API contract and the lessons learned lived only in code and chat).
