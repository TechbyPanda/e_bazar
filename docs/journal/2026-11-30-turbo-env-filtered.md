# Settings from the shell didn't reach the API under Turborepo

**Date:** 2026-11-30 · **Milestone:** M5 · **Area:** Tooling · **Tags:** turborepo, env, settings

## What happened

While planning settings, it turned out `$env:PORT=5000; npm run dev` would not reach
the API: the setting would silently do nothing.

## Root cause

Turborepo's strict env mode hides shell variables from tasks unless they are listed.

## Fix

`turbo.json` lists `NODE_ENV`, `PORT` and `MONGODB_URI` in `passThroughEnv` for `dev`.

## Lesson

Build tools can sandbox the environment; when a setting "does nothing", check what the process
actually receives.

## Interview angle

Turborepo filtered environment variables for cache correctness; I allowed exactly
the ones the dev task needs instead of turning the protection off.

[← All entries](README.md)
