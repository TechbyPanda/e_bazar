# Mongoose doesn't retry the first connection

**Date:** 2026-11-30 · **Milestone:** M6 · **Area:** Backend · **Tags:** mongoose, mongodb, resilience

## What happened

While planning "start even if the DB is down", it turned out the API would never
connect if MongoDB was down at startup, even after MongoDB came up.

## Root cause

Mongoose reconnects automatically only after a connection has succeeded once. A failed
_first_ connect is not retried. It also emits `disconnected` when that first attempt fails.

## Fix

`config/db.ts` retries every 5 s until it connects or the API shuts down, and prints "connection
lost" only when a live connection drops.

## Lesson

"Auto-reconnect" in a library's docs often has conditions; test the start-while-down case.

## Interview angle

The API is designed to start without its database and report via `/ready`; I found
the driver doesn't retry an initial failure and added a retry loop, with readiness reflecting the state.

[← All entries](README.md)
