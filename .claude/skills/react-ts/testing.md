# Writing frontend tests (read when writing or fixing tests)

The rules and the test-first table are in SKILL.md section 8. This file is the how-to.

## Setup and conventions
- Runner: Vitest (or the repo's Jest). `npm test` runs once; `npx vitest <pattern>` runs matching files;
  `npx vitest` watches.
- File lives next to the code: `auth.validation.ts` → `auth.validation.test.ts`,
  `SigninForm.tsx` → `SigninForm.test.tsx`.
- The Vitest config mirrors the `@/` alias from `tsconfig.json`, so tests import like the app does.
- Import test helpers explicitly (`import { describe, expect, it, vi } from "vitest"`); no globals.
- Default environment is `node` (fast). Files that render React start with
  `// @vitest-environment jsdom`.
- Component tests need `@testing-library/react`, `@testing-library/user-event` and `jsdom`, plus `msw`
  for network mocks. If the repo doesn't have them yet, ask before adding them.

## Naming and shape
- `describe` = the unit (`validateSignIn`, `SigninForm`). `it` = one behaviour as a sentence:
  `it("shows both field errors and sends nothing when the form is empty")`.
- One behaviour per test. Arrange → act → assert, separated by blank lines.
- Assert with the same constants the code uses (`SIGN_IN_MESSAGES.passwordRequired`), never retyped strings.

## By layer

**Validation, mappers, formatters: plain input → output.** Most logic should live here.
```ts
it("flags an empty form on both fields", () => {
  const errors = validateSignIn({ email: "", password: "" });

  expect(errors).toEqual({
    email: SIGN_IN_MESSAGES.emailInvalid,
    password: SIGN_IN_MESSAGES.passwordRequired,
  });
});
```

**Components: test what the user sees and does.** Query by role and label, interact with `userEvent`,
assert on visible output and on the callbacks the component was given:
```tsx
// @vitest-environment jsdom
it("shows both field errors and sends nothing when the form is empty", async () => {
  const onSubmit = vi.fn();
  render(<SigninForm isSubmitting={false} onSubmit={onSubmit} submitError={null} />);

  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(screen.getByText(SIGN_IN_MESSAGES.passwordRequired)).toBeDefined();
  expect(onSubmit).not.toHaveBeenCalled();
});
```
Don't assert on state variables, class names or component internals; a refactor that keeps behaviour must
keep the test green.

**Hooks: test through the data library, network mocked at the edge.** Render with `renderHook` inside a
fresh `QueryClientProvider` per test (`retry: false`), and mock HTTP with MSW (or mock the
`<feature>.service` module). Never mock React Query itself or the hook under test.

**Pages (hooks + routing): one integration test per flow,** e.g. "successful sign-in redirects home", with
the router mocked and the network handled by MSW.

## What not to test
React or library behaviour, styling, static markup with no logic, and trivial pass-through components.

## When a test fails
1. Read the assertion diff first; for "unable to find element", read the printed DOM.
2. Run just that test (`npx vitest SigninForm -t "empty"`).
3. Decide which is wrong, the code or the test, from the requirement, not from which is easier to change.
   Never edit a test just to make it pass.
4. Prove a new test can fail: break the code it protects once, see it go red, restore.
