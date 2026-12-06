# In-memory MongoDB took longer than the test timeout

**Date:** 2026-12-01 · **Milestone:** M7 · **Area:** Backend · **Tags:** testing, vitest, mongodb

## What happened

The first `/ready` test run failed before any test ran.

## Root cause

Vitest gives setup hooks 10 s. Starting a MongoDB replica set (and, on the first run,
downloading the ~770 MB binary) takes longer.

## Fix

The `beforeAll` that starts MongoDB gets a 60 s timeout; the binary is cached after the first
download.

## Lesson

Test setup that starts a real process needs an explicit timeout.

## Interview angle

Integration tests used a real throwaway database; I sized the setup timeout for
starting a process, not for running a function.

[← All entries](README.md)
