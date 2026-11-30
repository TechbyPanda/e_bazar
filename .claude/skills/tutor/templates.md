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

## Notes file (optional, `notes/<topic>.md`, for revising months later)
Sections: **Problem** · **What I built** · **Key concepts** (in my words) · **Mistakes I made** ·
**Interview Q&A** · **Still unclear**.
