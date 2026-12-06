# The API said "listening" when the port was taken

**Date:** 2026-11-30 · **Milestone:** M6 · **Area:** Backend · **Tags:** express, startup, errors

## What happened

With port 4000 already in use, the API printed "API listening" but wasn't listening.

## Root cause

Express 5 passes listen errors (like `EADDRINUSE`) to the `app.listen` callback instead of
throwing. The M3 code assumed a crash, so the error was silently ignored.

## Fix

The callback checks its `error` argument, prints `Cannot start API on port <n>: ...` and exits
with code 1.

## Lesson

After a major-version upgrade, check how errors are reported, not just the happy path.

## Interview angle

A framework major version changed error reporting from throwing to a callback
argument; I found it from a misleading startup log and made startup fail loudly.

[← All entries](README.md)
