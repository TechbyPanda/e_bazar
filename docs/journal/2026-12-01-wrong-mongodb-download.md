# Installing the test database downloaded the wrong MongoDB

**Date:** 2026-12-01 · **Milestone:** M7 · **Area:** Backend · **Tags:** dependencies, monorepo, mongodb

## What happened

Installing `mongodb-memory-server` started a ~700 MB download of MongoDB 8.2.6, though
8.0.38 was pinned in `apps/api/package.json` to match Docker's 8.0.

## Root cause

The package's postinstall resolves its config from the root `package.json`, not the
workspace's, so the pin was ignored at install time (it is read correctly at test time, from `apps/api`).

## Fix

Install with `MONGOMS_DISABLE_POSTINSTALL=1`; the first test run downloads 8.0.38.

## Lesson

Check what a package's install step does, and where it reads config, before installing it.

## Interview angle

In a monorepo, a dependency's install hook ignored our workspace config; I traced
where it resolved config from and moved the download to test time, pinned to the production version.

[← All entries](README.md)
