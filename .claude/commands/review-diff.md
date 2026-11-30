---
description: Senior code review of the current uncommitted changes, most severe issues first
argument-hint: [optional focus, e.g. "security" or "the auth files"]
allowed-tools: Bash(git status:*), Bash(git diff:*)
---
## Changes to review
- Status: !`git status --short`
- Diff: !`git diff HEAD`

## Your job
Review these changes as a strict senior engineer. Extra focus (if any): $ARGUMENTS

Use the project's skills as the standard (node-ts / react-ts checklists, plus ui.md for UI changes).
Check, in this order:
1. **Correctness:** bugs, unhandled cases (empty, null, error, concurrent), broken contracts.
2. **Security:** missing validation or auth/ownership checks, secrets, data leaks in responses or logs.
3. **Scope:** anything the task didn't need (refactors, renames, formatting-only lines, debug code).
4. **Design:** one job per function, right layer, naming, duplication, magic values.
5. **Tests:** is each behaviour change proven, including a failure path?

Output a numbered list, most severe first. Each item: `file:line`, the problem, why it matters, and the
fix in one sentence. Label each as **must fix**, **should fix** or **nit**. End with a one-line verdict.
Don't change any files.
