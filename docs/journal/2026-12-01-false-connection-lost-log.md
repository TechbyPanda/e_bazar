# Test teardown logged a false "connection lost"

**Date:** 2026-12-01 · **Milestone:** M7 · **Area:** Backend · **Tags:** testing, mongoose, logging

## What happened

After the `/ready` tests, the log said "MongoDB connection lost, reconnecting".

## Root cause

The test called `mongoose.disconnect()` directly. The app's own `disconnectDb()` sets a
"closing" flag that tells the `disconnected` listener this is deliberate; bypassing it made a planned
close look like an outage.

## Fix

Teardown calls `disconnectDb()`.

## Lesson

Tests should drive resources through the app's own lifecycle functions, or they test a path
production never takes.

## Interview angle

A misleading log in tests showed my teardown bypassed the app's shutdown path; using
the real function fixed the log and made the test closer to production.

[← All entries](README.md)
