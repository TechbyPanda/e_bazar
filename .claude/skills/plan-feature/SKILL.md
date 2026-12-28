---
name: plan-feature
description: Turn a feature request ("add authentication", "users can share tasks") into a short reviewed spec and a few vertical-slice tickets in docs/features/<feature>.md, then build it. Acts as product manager + tech lead; the node-ts / react-ts skills do the building. Fast first: the simplest working version now, refinements logged in docs/later.md. Use when the user asks to build, add or implement a feature that touches more than one file or layer, or says "plan", "spec", "tickets", or "do T<n>" / "next ticket". Not for one-file fixes or bugs.
---

# Plan a feature, then build it fast

Goal: a working feature the user can click through, as soon as possible, in simple code they can read.
Plan just enough to avoid building on guesses; build the **simplest version that works end to end**; write
every refinement we skipped into `docs/later.md` so nothing is lost and nothing slows the first version.

Two modes: **Plan** (no code) and **Build** ("do T2", "next ticket", "build it").
Skip this skill for small, clear changes: just do them.

## Prioritise first

Launch features come before everything else. Before planning, ask: does a shopper or seller need this to
use the product? If not (CI, extra API styles, caching, rate limits, test setups, refactors, polish), it
goes to `docs/later.md`, not into the plan. Infrastructure is added only when a feature needs it to work.

## Fast first, improve later (the default)

The first version of a feature is **simple, working and readable**, not complete:

- Happy path plus the obvious failures (bad input → 400, not found → 404, out of stock). No rare edge cases.
- One API style for new work: **GraphQL** (what the web reads). No REST twin unless asked.
- Plain code over abstractions: no generic helpers, config options, or layers "for later".
- Each shortcut gets a `// LATER: <what>` comment where it lives **and** a line in `docs/later.md`.
- The user says "careful mode" for a feature that needs more (money, auth, orders): then add the edge
  cases, the tests and the stops listed under each step below as *(careful)*.

## Plan mode

1. **Understand.** Restate the request in one sentence. Read `CLAUDE.md`, `docs/roadmap.md`, and the code the
   feature touches (patterns to copy, things to reuse). If the user didn't name the milestone, ask.
2. **Ask at most 3 questions**, only where two readings lead to different code, each with a default. Decide
   the rest yourself and record it in **Decisions**.
3. **Write the spec** from [template.md](template.md): about one screen long. Goal, 3–6 checkable outcomes,
   the API contract (GraphQL types or REST path, inputs, outputs, errors), screens in a few lines each (a
   wireframe only for a new, non-obvious layout; see [ui-questions.md](ui-questions.md)) including what a guest,
   a signed-in user and an admin each see, out of scope, and
   tickets. No edge-case essays.
4. **Tickets = vertical slices.** One ticket delivers one thing the user can see working, from data to
   screen (model → API → page), even if that's 5–10 files. A feature is usually **1–4 tickets**.
   Order: what's needed to see something first (e.g. list → detail → add to cart → checkout).
5. **Stop for review:** show the path, the outcomes, the decisions, the questions, the ticket list (one line
   each). No code until the user approves.

## Build mode

1. Read the spec. "Next ticket" = first `todo` ticket whose dependencies are `done`.
2. Load the ticket's skill (`node-ts`, `react-ts`, or both for a slice) and build it, simplest version.
3. **Build the tickets back to back** unless the user said to stop after each *(careful: stop after each)*.
   Mark each `done` as you go.
4. If the spec turns out wrong, make the smallest change that works, note it in the spec's Changelog, and
   tell the user at the end. Stop and ask only if it changes what the user sees.
5. Hit a bug you can't explain in one look? Use the `debug` method, then carry on.
6. **At the end of the feature, once:** `npm run check-types`, `npm run lint`, `npm run test` (existing tests
   still pass), `npm run format:check` (fix with `npx prettier --write <files>`). Run the app and click
   through the outcomes yourself where you can.
7. **Tests:** only for logic where a bug costs money or data (prices, totals, stock, auth, orders): the happy
   path and one failure. Nothing else needs a new test in the first version *(careful: a test per outcome)*.
8. **Docs, once per feature:** `docs/backend/api/` for API changes, README if running the app changed,
   `docs/later.md` for shortcuts, roadmap status. Journal entries and new skill rules only when the user asks.
9. **Stop:** list what was built (files, one line each), the outcomes to check (URLs, queries), and the new
   `later.md` items. The user checks it in the browser; their fixes are the next step.

## Rules
- The spec is the source of truth for *what*; keep it short. Don't repeat what the skills already decide.
- Never build anything from Out of scope or `later.md` unasked; suggest it instead.
- When a feature ships, summarise its outcomes and decisions in `docs/features/README.md` (the log of what's
  built), move its shortcuts to `docs/later.md`, and delete the spec.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
- 2026-11-30: Ask which milestone is next instead of assuming (why: scope picked by assumption was wrong).
- 2026-12-10: Fast first: vertical-slice tickets built back to back, one check at the end of the feature,
  tests only for money/data logic, shortcuts logged in `docs/later.md`, launch features before infrastructure
  (why: 13 milestones in 10 days delivered only product list and detail; the process cost more than the code).
  Replaces the 2026-11-30 "1–3 files per ticket" and 2026-12-01 "one ticket at a time", "Prettier per
  ticket" and "docs per ticket" rules.
- 2026-12-11: One summary log of shipped features (`docs/features/README.md`) instead of keeping each
  finished spec (why: the user wanted one file a new session can read, not seven long specs).
- 2026-12-28: Fast first cuts rare cases, not the small things every user notices (`react-ts/ui.md`, section 6):
  those belong to the ticket that builds the screen (why: they came back as separate requests later).
