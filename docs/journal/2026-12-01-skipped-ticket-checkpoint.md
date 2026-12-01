# Ran two tickets back to back; a test run mid-install looked like a failure

**Date:** 2026-12-01 · **Milestone:** M7 · **Area:** Process · **Tags:** workflow, testing

## What happened

Asked to "finish the remaining tasks", T2 and T3 were done in one go. A test run while
the T3 dependency was still installing failed, which looked like broken code.

## Root cause

Skipping the check after each ticket: there was no point where "T2 is done and green" was
confirmed before T3 started changing things.

## Fix

Finished the install, then ran the tests: 3 passed. The `plan-feature` skill now says "finish the
rest" still means one ticket, then stop.

## Lesson

Small checkpoints only help if you actually stop at them.

## Interview angle

I work in small, verified steps; when I skipped a checkpoint I got a false failure, so
I made "stop after each step" an explicit rule in my workflow.

[← All entries](README.md)
