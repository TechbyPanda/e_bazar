---
description: Check that the current diff contains only what the task needed
argument-hint: <the task, in one sentence>
allowed-tools: Bash(git diff:*), Bash(git status:*)
---
The task was: $ARGUMENTS

Changed files: !`git status --short`
Diff: !`git diff HEAD --stat`

Read the full diff (`git diff HEAD`) and sort every change into:
- **Needed:** directly required by the task.
- **Questionable:** related but not required (say why it might still be justified).
- **Out of scope:** refactors, renames, formatting-only or line-ending changes, debug code, unrelated files.

List the questionable and out-of-scope changes with `file:line` and how to revert each. Don't change files.
