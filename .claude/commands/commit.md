---
description: Draft a commit message for the staged changes (doesn't commit unless I say so)
argument-hint: [optional context, e.g. ticket id]
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*)
---
- Staged changes: !`git diff --cached --stat`
- Full staged diff: !`git diff --cached`
- Recent commit style: !`git log --oneline -8`
- Extra context: $ARGUMENTS

If nothing is staged, say so and list the unstaged files instead.

Otherwise draft one commit message that matches the repo's style:
- Subject: imperative, at most ~65 characters, says what changed (e.g. "Add sign-out button to task board").
- Body (only if useful): why the change was made and anything a reviewer should know; wrap at ~72.
- If the staged changes mix unrelated work, say so and suggest how to split them.

Show the message and stop. Commit only if I reply "commit".
