# Templates: exercise, progress file, notes

## Exercise file (`exercises/<NN>-<topic>-L<level>.md`, next to the exercise code)

```md
# <NN> — <Title> (Level <n>: <level name>)

**Concept:** <one concept, e.g. Express error-handling middleware>
**Thinking skill:** <from thinking.md, e.g. Debug with hypotheses>
**Time box:** <20–45> minutes

## Ticket
- **Goal:** <outcome in one sentence>
- **Where:** <files the learner may change>
- **Follow:** <pattern to copy, if any>
- **Constraints:** <rules: e.g. don't edit tests>
- **Out of scope:** <what not to touch>
- **Done when:**
  - [ ] <checkable outcome>
  - [ ] Tests pass: `<command>`
  - [ ] <level-specific deliverable: explanation / hypothesis log / questions / PR description>

## Bug report (Level 2 only)
<Symptom, steps to reproduce, expected vs actual, from the user's point of view.>

## Your notes
<!-- Write your plan, questions, trace table or hypothesis log here before coding. -->

## Interview questions (answer after you finish)
1. <Why-question about the concept>
2. <Trade-off or "what would happen if…" question>
```

Hints are **not** in this file. Keep them in your own notes for the exercise and reveal one tier per
`hint`:
- Tier 1 — where to look ("Look at the order the routers are registered.")
- Tier 2 — the concept ("Express matches routes in registration order.")
- Tier 3 — nearly the answer, in words ("`/stats` must be declared before `/:id`.")

## Progress file (`progress.md` in the practice location)

```md
# Learning progress

## Topics
| Topic | Level | Passed | Last practised |
|---|---|---|---|
| Express middleware | 2 | 3 | 2026-11-29 |

## Log
| # | Exercise | Level | Result | Hints | Notes |
|---|---|---|---|---|---|
| 01 | Error handler order | 2 | pass with notes | T1 | Fixed symptom first; found cause after hint |

## Repeated mistakes (focus areas)
- <Mistake in the learner's words> — seen <n> times — next exercise targets it

## Strengths
- <Specific thing done well>
```

## Revision notes (`revision/` in the practice location, for revising months later)

A question bank the learner keeps after the exercises are deleted. Every entry must **stand alone**: no
ticket or exercise ids, no "see the ticket", no links to exercise files or plans. The learner will delete
those. Link only to real code that stays (the project's source files), and copy the relevant code excerpt
into the entry so it still reads right if that code changes.

What goes in: every interview question from a review, and every concept question the learner asks
("what is a Navbar?", "server-side vs client-side?"), whether or not it came from an exercise.

```
revision/
  README.md          # index: Topics table + All questions table + "How to add a question"
  <section>.md       # one file per logical section, e.g. nextjs-routing, server-vs-client,
                     # component-design, html-accessibility, node-api, mongodb
```

`README.md`:

```md
# Revision notes
<one paragraph: entries stand alone and start with the problem; how to revise (answer out loud first)>

## Topics
| # | Section | Area | Covers | Questions |
|---|---|---|---|---|
| 1 | [Next.js routing](nextjs-routing.md) | Frontend · Next.js | App Router, route constants | 1 |

## All questions
| # | Problem (one line) | Question | Section |
|---|---|---|---|
| Q1 | <the situation, one line> | <the question> | [Section](file.md#anchor) |

## How to add a question
<the entry order below>
```

Each entry in a section file, in this order:

```md
## Q<n>. <short title>

**Problem:** <the real situation in the project that raised the question, written so it makes sense with
no other notes: what existed, what was needed, what made it tricky>

**Question:** <the question>

**Why we use it:** <for "what is X?" questions about a tool or pattern: the one-sentence reason it
exists, i.e. the problem it solves. Omit for questions that aren't about a tool or pattern.>

**Short answer:** <2–4 sentences>

<optional comparison table: options / clues / trade-offs>

**In this repo:** <links to real source files + a code excerpt copied in>

**Remember:**
- <2–3 bullets>
```

Rules:
- Number questions globally (Q1, Q2, ...) and add every new one to **All questions** and the **Topics** count.
- New section: create the file, add a Topics row. Group by logical area (framework, language, HTML/a11y,
  API, database), not by exercise.
- If the answer would solve an exercise the learner hasn't finished, use a generic example (made-up
  names) and leave a line "How I solved it in <project> (fill in once it's done):" for the learner.
