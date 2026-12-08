# Journal

Problems met while building e_bazar: what happened, the root cause, the fix, the lesson, and how to tell it
in an interview. One problem per file, newest first. When and how to add one:
[`.claude/skills/DOCUMENTING.md`](../../.claude/skills/DOCUMENTING.md).

Search by area or tag with your editor, or `grep -l "Tags:.*mongodb" docs/journal/*.md`.

| Date       | Problem                                                                                                               | Milestone | Area     | Tags                                 |
| ---------- | --------------------------------------------------------------------------------------------------------------------- | --------- | -------- | ------------------------------------ |
| 2026-12-08 | [68 files failed Prettier, all line endings](2026-12-08-crlf-fails-prettier.md)                                       | M13       | Tooling  | git, prettier, windows, line-endings |
| 2026-12-06 | [In tests, our GraphQL errors were masked as "Something went wrong"](2026-12-06-two-graphql-instances-in-tests.md)    | M11       | Backend  | graphql, vitest, testing, modules    |
| 2026-12-06 | [GraphQL's status code for a bad query depends on the Accept header](2026-12-06-graphql-status-depends-on-accept.md)  | M11       | Backend  | graphql, http, yoga, testing         |
| 2026-12-01 | [Ran two tickets back to back; a test run mid-install looked like a failure](2026-12-01-skipped-ticket-checkpoint.md) | M7        | Process  | workflow, testing                    |
| 2026-12-01 | [Test teardown logged a false "connection lost"](2026-12-01-false-connection-lost-log.md)                             | M7        | Backend  | testing, mongoose, logging           |
| 2026-12-01 | [In-memory MongoDB took longer than the test timeout](2026-12-01-test-setup-timeout.md)                               | M7        | Backend  | testing, vitest, mongodb             |
| 2026-12-01 | [Installing the test database downloaded the wrong MongoDB](2026-12-01-wrong-mongodb-download.md)                     | M7        | Backend  | dependencies, monorepo, mongodb      |
| 2026-11-30 | [The API said "listening" when the port was taken](2026-11-30-listen-error-ignored.md)                                | M6        | Backend  | express, startup, errors             |
| 2026-11-30 | [Mongoose doesn't retry the first connection](2026-11-30-mongoose-no-first-retry.md)                                  | M6        | Backend  | mongoose, mongodb, resilience        |
| 2026-11-30 | [Settings from the shell didn't reach the API under Turborepo](2026-11-30-turbo-env-filtered.md)                      | M5        | Tooling  | turborepo, env, settings             |
| 2026-11-30 | [Google fonts broke the Next.js dev server](2026-11-30-google-fonts-turbopack.md)                                     | M2        | Frontend | nextjs, turbopack, fonts             |
