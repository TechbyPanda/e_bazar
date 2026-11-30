# Writing backend tests (read when writing or fixing tests)

The rules and the test-first table are in SKILL.md section 10. This file is the how-to.

## Setup and conventions
- Runner: Vitest (or the repo's Jest). `npm test` runs once; `npx vitest <pattern>` runs matching files;
  `npx vitest` watches.
- File lives next to the code: `user.service.ts` → `user.service.test.ts`. Import the code exactly as the
  app does (ESM repos keep the `.js` suffix: `import { signInSchema } from "./auth.validator.js"`).
- Import test helpers explicitly (`import { describe, expect, it, vi } from "vitest"`); no globals.
- The config excludes build output (`dist/`), or compiled copies of tests run twice.

## Naming and shape
- `describe` = the unit (`signInSchema`, `createTask`). `it` = one behaviour as a sentence a product person
  could read: `it("returns 404 when the task belongs to another user")`.
- One behaviour per test. Arrange → act → assert, separated by blank lines.
- Test data via small factory functions with overridable defaults, not copy-pasted objects:
  ```ts
  const buildUser = (overrides: Partial<UserRecord> = {}) => ({
    _id: "user-1", name: "Jane", email: "jane@example.com",
    createdAt: new Date("2026-01-01"), updatedAt: new Date("2026-01-01"), ...overrides,
  });
  ```
- Assert the outcome a caller sees (return value, thrown error, status + body), not internal calls,
  unless the call *is* the behaviour (e.g. "doesn't write when validation fails").

## By layer

**Validators and pure helpers: plain input → output.**
```ts
it("rejects unknown keys so extra fields can't reach the service", () => {
  const result = signInSchema.safeParse({ email: "jane@example.com", password: "secret", isAdmin: true });

  expect(result.success).toBe(false);
});
```

**Services: fake the repository, test the rules.** In a function-based repo, mock the repository module
at the boundary (or pass the repository in, if the service takes it as an argument):
```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as userRepository from "./user.repository.js";
import { getProfile } from "./user.service.js";

vi.mock("./user.repository.js");

describe("getProfile", () => {
  beforeEach(() => vi.resetAllMocks());

  it("throws 404 when the user does not exist", async () => {
    vi.mocked(userRepository.findUserById).mockResolvedValue(null);

    await expect(getProfile("missing")).rejects.toMatchObject({ status: 404 });
  });
});
```
Mock only the repository (the I/O boundary). Never mock the function under test or other services' internals.

**Endpoints: real HTTP, real test database.** Use Supertest against `createApp()` (that's why `app` and
`listen` live in separate files) and a throwaway database: Testcontainers, `mongodb-memory-server` for
Mongo, or a dedicated test schema for SQL. Reset data between tests. Check status code **and** body shape,
including the error shape. Cover: invalid input (400), no auth (401), another user's resource (404/403),
duplicate (409), happy path.
Adding Supertest or a test-DB package is a new dependency: ask first.

**Repositories: integration only.** Run real queries against the test database; mocking the ORM proves
nothing.

## What not to test
Framework or library behaviour (that Express routes, that Zod parses strings), private helpers already
covered through their public function, and trivial pass-throughs.

## When a test fails
1. Read the assertion diff first: expected vs received usually names the bug.
2. Run just that test (`npx vitest user.service -t "throws 404"`).
3. Decide which is wrong, the code or the test, from the requirement, not from which is easier to change.
   Never edit a test just to make it pass.
4. Prove a new test can fail: break the code it protects once, see it go red, restore.
