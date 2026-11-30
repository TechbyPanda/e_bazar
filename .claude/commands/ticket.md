---
description: Turn a short request into a precise, scoped task (Goal / Where / Follow / Out of scope / Done when), confirm it, then do it
argument-hint: <what you want done>
---
Task: $ARGUMENTS

Before writing any code, turn the task into this ticket and show it to me:

- **Goal:** the outcome in one sentence.
- **Where:** the exact files you will change or create. Nothing else may change.
- **Follow:** the existing file whose pattern you will copy.
- **Constraints:** limits, defaults, rules specific to this task.
- **Out of scope:** no refactors, renames, reformatting, or other routes/components.
- **Done when:** checkable outcomes, the tests you will add (including one failure case), and lint,
  type-check and tests passing.

If anything is ambiguous, ask me (at most 3 questions, each with your recommended default) instead of
guessing. If the task spans several layers or more than ~6 files, suggest using the plan-feature skill.

After I confirm, do exactly the ticket, verify every "Done when" line, show me the diff summary, and stop.
