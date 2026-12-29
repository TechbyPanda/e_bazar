# M28: Change your own password

Status: approved
Requested: 2026-12-29 · follow-up to M27: people should be able to replace the password the admin gave them

## Outcomes (what the user checks)

- [ ] `Profile` has `Change password`. It asks for the current password and a new one, with `Show passwords`.
- [ ] A wrong current password says so, and nothing changes.
- [ ] After changing it, this browser stays signed in and every other device is signed out.
- [ ] Store staff don't see it: a store's login is shared, so one person could lock out the other tills. The admin resets it.

## API contract

- `changePassword(input: { currentPassword, newPassword }): AuthResult!`: new tokens for this device; every older sign-in ends.
  `INVALID_CREDENTIALS` for a wrong current password, `FORBIDDEN` for store staff.

## Tickets

- **T1:** the mutation, `/profile/password`, tests, docs.

## Out of scope

Forgot-password emails (needs M21's email), changing a name or email.
