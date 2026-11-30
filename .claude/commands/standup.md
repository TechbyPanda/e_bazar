---
description: Draft my daily standup from recent commits and open tickets
argument-hint: [since, default "yesterday"]
allowed-tools: Bash(git log:*), Bash(git status:*), Bash(git config:*)
---
- My git name: !`git config user.name`
- Commits since yesterday (all authors): !`git log --since="yesterday" --oneline --format="%h %an: %s"`
- Uncommitted work: !`git status --short`

Use only my commits (author = my git name). Period: $ARGUMENTS (default: since yesterday; for a different
period, run `git log --since=<period> --author=<my name> --oneline` yourself).
Also check `docs/features/*.md` for tickets marked `in-progress` or next `todo`.

Write a standup in plain words a non-developer can follow:
- **Done:** what I finished (outcomes, not commit messages).
- **Today:** what I'll do next.
- **Blockers:** anything waiting on someone else, or "none".
3–6 bullets total.
