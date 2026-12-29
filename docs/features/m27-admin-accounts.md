# M27: The admin adds customers and resets passwords

Status: approved
Requested: 2026-12-29 · "show the password as well … I can add customers from my front end … in some case user is not able to create or update their password. I can do that by myself as an admin"

## Goal

When someone can't sign up or has forgotten their password, the admin sorts it out in a minute.

## Outcomes (what the user checks)

- [ ] `/admin/customers` has `Add customer`. The new customer can sign in at once.
- [ ] Every customer, store and analytics account has `Reset password`.
- [ ] After adding or resetting, the email and new password are shown once, with `Copy sign-in details`.
- [ ] The old password stops working, and the account is signed out of its devices.
- [ ] Nobody but the admin can do this, and an admin's own password can't be reset here.

## Decision: saved passwords are not shown

Only a one-way hash of a password is stored, so there is nothing to show. Storing a readable copy would hand every
customer's password to anyone who gets the database, and people reuse passwords on other sites. A reset solves the same
problem without that.

## API contract

- `createCustomer(input: SignUpInput!): User!`: same rules as signing up; signs nobody in. `EMAIL_TAKEN`.
- `setUserPassword(id: ID!, password: String!): User!`: ends every sign-in of that account. `NOT_FOUND` for an unknown id
  and for an admin.
- `AdminStore` gains `loginId`, the account to reset.

## Tickets

- **T1 API:** both mutations, `loginId`, tests, docs.
- **T2 Web:** `Add customer`, `Reset password`, sign-in details with copy, tests, docs.

## Out of scope

Changing your own password, forgot-password emails, a record of who reset what (`docs/later.md`).
