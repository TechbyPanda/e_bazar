# 68 files failed Prettier, all line endings

**Date:** 2026-12-08 · **Milestone:** M13 · **Area:** Tooling · **Tags:** git, prettier, windows, line-endings

## What happened

`npm run format:check` reported 67 files with "code style issues" on Windows (68 in the first count), so
the whole-repo check was useless and we only checked changed files. Before adding it to CI we needed it green.

## Root cause

Git for Windows ships with `core.autocrlf=true`: files are stored with LF but checked out with CRLF.
Prettier's default `endOfLine` is `lf`, so every CRLF file "failed". With line endings ignored
(`prettier --check . --end-of-line auto`) every file passed: no real formatting problem existed.

## Fix

A root `.gitattributes` with `* text=auto eol=lf` (binary files marked `binary`) makes every checkout LF on
every OS, whatever `core.autocrlf` says. `git ls-files --eol` confirmed the index already held LF, so no
commit changes content. Files already in the working copy kept CRLF until rewritten; `npx prettier --write .`
rewrote them (`git diff` empty afterwards).

Side effect: `git status` still lists the rewritten files as `M` while `git diff` shows nothing. Git treats
a file whose size differs from the size cached in the index as modified without comparing content, and
`git update-index --refresh` can't clear it; the next `git add` of those files does, with no content change.

## Lesson

When a formatter fails on many files at once, check with line endings ignored first: it is usually the
checkout, not the code. Pin line endings in the repo (`.gitattributes`), not in each developer's git config.

## Interview angle

A whole-repo formatting check failed on Windows only; I proved it was CRLF checkouts by re-running with line
endings ignored, then fixed it for every machine and CI with one `.gitattributes` line instead of asking
each developer to change their git config.

[← All entries](README.md)
