# Accounts and tokens

GraphQL only (`POST /graphql`). Code: `apps/api/src/modules/auth/` and `modules/users/`.

## Operations

```graphql
type Query {
  me: User # the signed-in user; null for a guest
}
type Mutation {
  signUp(input: SignUpInput!): AuthResult! # name, email, password
  signIn(input: SignInInput!): AuthResult! # email, password
  refreshSession(refreshToken: String!): AuthResult! # swaps the refresh token for a new pair
  signOut(refreshToken: String!): Boolean!
  changePassword(input: ChangePasswordInput!): AuthResult! # currentPassword, newPassword
}
type AuthResult {
  user: User!
  accessToken: String! # send it as Authorization: Bearer <accessToken>
  accessExpiresAt: String! # 15 minutes
  refreshToken: String! # works once
  refreshExpiresAt: String! # 7 days
}
type User {
  id: ID!
  name: String!
  email: String!
  role: Role!
  phone: String
  address: String
}
enum Role {
  CUSTOMER
  ADMIN
  STORE_STAFF
  ANALYTICS
}
```

| Operation        | Input rules                                                                                       | Errors                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `signUp`         | name 1–80 characters; valid email, any letter case; password 8–128 characters                     | `EMAIL_TAKEN`, `VALIDATION_ERROR`                                                     |
| `signIn`         | email, password                                                                                   | `INVALID_CREDENTIALS`                                                                 |
| `refreshSession` | the refresh token                                                                                 | `UNAUTHENTICATED`: unknown, expired or reused                                         |
| `signOut`        | the refresh token; ends that sign-in, and answers `true` even for an unknown one                  | none                                                                                  |
| `changePassword` | the current password, and a new one of 8–128 characters. Ends every sign-in and answers a new one | `INVALID_CREDENTIALS`, `UNAUTHENTICATED`, `FORBIDDEN`: store staff, who share a login |

## Try it

```bash
curl localhost:4000/graphql -H "Content-Type: application/json" -d '{"query":"mutation { signIn(input: { email: \"asha@example.com\", password: \"chowkly-demo\" }) { accessToken refreshToken } }"}'
curl localhost:4000/graphql -H "Content-Type: application/json" -H "Authorization: Bearer <accessToken>" -d '{"query":"{ me { name role } }"}'
```

## How it works

- **Access token:** a JWT signed with `JWT_SECRET` (HS256), holding only the user's id. It can't be taken back, so it lasts
  15 minutes. The user is still read from the database on every request, so a changed role counts at once.
- **Refresh token:** 32 random bytes. The `refreshtokens` collection keeps only its SHA-256 hash, the user, `expiresAt`
  (7 days, counted again from every refresh) and a `familyId` shared by all tokens from one sign-in.
- **Rotation:** each refresh token works once. Using it again more than 30 seconds later ends the whole family, because a thief
  and the owner can't be told apart. The 30 seconds are for pages that refresh twice at the same moment.
- **Password:** stored as a salted scrypt hash. `passwordHash` is `select: false`, so only `findUserWithPassword` reads it.
- **Unknown email or wrong password:** same message, and a hash is checked either way so both take about as long.
- **Roles:** sign-up always makes a `CUSTOMER`. An admin is made only by `npm run create-admin -w api`.
- **Access:** resolvers call `requireUser(context.user)` or `requireAdmin(context.user)` first
  (`modules/users/users.service.ts`). A guest gets `UNAUTHENTICATED`; a customer on an admin operation gets `FORBIDDEN`.
