---
description: Write a pull request description from the current branch's changes
argument-hint: [base branch, default main]
allowed-tools: Bash(git log:*), Bash(git diff:*), Bash(git branch:*), Bash(git rev-parse:*)
---
- Current branch: !`git rev-parse --abbrev-ref HEAD`
- Base branch: $ARGUMENTS (use `main` if empty)

Read `git log <base>..HEAD --oneline` and `git diff <base>...HEAD`, then write a PR description for a
reviewer:

**What:** 2–4 bullets of user-visible or API-visible changes.
**Why:** the problem it solves, linking the spec/ticket if there is one (`docs/features/…`).
**How:** key decisions and trade-offs a reviewer should know; nothing they can read in the diff anyway.
**How to test:** steps a reviewer can follow, plus the automated tests added.
**Risks / follow-ups:** what could break, what was deliberately left out.

Plain, short, skimmable. Show it and stop; don't create the PR unless I ask.
