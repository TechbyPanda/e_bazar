# Google fonts broke the Next.js dev server

**Date:** 2026-11-30 · **Milestone:** M2 · **Area:** Frontend · **Tags:** nextjs, turbopack, fonts

## What happened

The web dev server failed with
`Can't resolve '@vercel/turbopack-next/internal/font/google/font'`.

## Root cause

`next/font/google` failed to load under Turbopack's dev server in this setup.

## Fix

Self-host Roboto with `next/font/local` (`app/fonts/Roboto-Latin-Variable.woff2`).

## Lesson

Self-hosting fonts removes a build-time network dependency and a source of tool bugs.

## Interview angle

A bundler issue blocked Google fonts; self-hosting fixed it and also removed a
third-party request at build time.

[← All entries](README.md)
