---
name: debug
description: Systematic method for fixing bugs, errors, crashes, failing tests and "it doesn't work" reports in any codebase: gather facts, reproduce, write a failing test, find the root cause (not the symptom), make the smallest fix, verify, and check for the same bug elsewhere. Use whenever the user reports a bug, pastes an error or stack trace, says something is broken, wrong, slow or flaky, or a test or build fails, before changing any code. Not for building new features.
---

# Debug: find the cause, then fix it once

Most wasted time and tokens in debugging come from changing code before understanding the bug: try
something, it still fails, try something else. This method makes every step produce evidence, so the fix
lands once and stays fixed.

## 1. Get the facts
Write down, from the user's report and your own checks:
- **Expected vs actual**, in one line each.
- **Exact error** text and stack trace (run the failing command yourself rather than guessing it).
- **Steps** to trigger it, and where: which app, page, endpoint, input, user.
- **Since when:** did it ever work? `git log` / `git diff` since the last known good state.

Ask the user only for what you can't find out yourself (their steps, their data, a screenshot).

## 2. Reproduce it
- Make the smallest reliable reproduction: one command, one request, one test, one click path.
- Can't reproduce? Don't fix blind. Gather more evidence (logs, the exact input, environment, versions)
  and say what you need.

## 3. Capture it in a failing test
- Write the test that shows the bug (see the project skill's testing guide) and watch it fail for the
  right reason. If a test isn't practical (styling, config, environment), write down an exact repro command
  or click path instead.

## 4. Find the root cause
- Start at the first stack frame in **our** code, not the framework's. Read the code there and what calls it.
- One hypothesis at a time: state it, run one check that proves or disproves it (a log line, a
  breakpoint, a narrower test), write the result down. Remove temporary logging afterwards.
- Regression? Compare with the last good commit (`git diff <good>..HEAD -- <area>`, or `git bisect`).
- Keep asking "why?" until the cause explains **every** symptom. A null check where a value is null is a
  symptom fix; finding why it is null is the cause.
- Two hypotheses wrong in a row → stop guessing: re-read the error, widen the search, question an
  assumption (stale build/cache, wrong env var, wrong data, version mismatch, a different process
  answering on that port).

## 5. Fix the cause, minimally
- The smallest change at the root cause. No refactors, renames or "while I'm here" edits.
- If the real fix is large or risky, say so and propose it; offer a safe interim fix only clearly labelled
  as one.

## 6. Verify
- The failing test now passes; the full suite, type-check and lint pass.
- Re-run the original reproduction steps and confirm the reported behaviour is gone.

## 7. Check for the same bug elsewhere
- Search for the same pattern (`grep` the faulty call, the same assumption, the copy-pasted block).
- Report other occurrences; fix them in this change only if the user agrees.

## 8. Report
Cause (one or two sentences, in plain words) → fix (files + what changed) → proof (test name, commands
run) → other places with the same pattern → anything still uncertain.
If the cause is a pattern that could recur, propose a one-line rule for the right skill (`.claude/skills/GROWING.md`).
If the bug took real effort, add a `docs/journal/` entry (format in `.claude/skills/DOCUMENTING.md`).

## Never
- Change code before you can explain the bug.
- Edit or delete a test to make it pass, or skip it.
- Silence the error: empty `catch`, `any` / `as` casts, `// @ts-ignore`, disabling a lint rule, longer
  timeouts, blind retries.
- Fix several unrelated things in one go; you won't know which change fixed it.
- Read the whole codebase. Follow the stack trace and the data.

## Lessons
<!-- Rules learned from real work, added only after the user approves (see .claude/skills/GROWING.md).
     Format: - YYYY-MM-DD: <rule> (why: <one clause>) -->
