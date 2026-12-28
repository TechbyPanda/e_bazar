# Accounts and sessions

GraphQL only (`POST /graphql`). Code: `apps/api/src/modules/auth/` and `modules/users/`.

## Operations

```graphql
type Query {
  me: User # the signed-in user; null for a guest
}
type Mutation {
  signUp(input: SignUpInput!): AuthResult! # name, email, password
  signIn(input: SignInInput!): AuthResult! # email, password
  signOut: Boolean!
}
type AuthResult {
  user: User!
  token: String!
  expiresAt: String!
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
}
```

| Operation | Input rules                                                                    | Errors                            |
| --------- | ------------------------------------------------------------------------------ | --------------------------------- |
| `signUp`  | name 1–80 characters; valid email, any letter case; password 8–128 characters  | `EMAIL_TAKEN`, `VALIDATION_ERROR` |
| `signIn`  | email, password                                                                | `INVALID_CREDENTIALS`             |
| `signOut` | none; ends the session of the token sent, and still answers `true` without one | none                              |

## Try it

```bash
curl localhost:4000/graphql -H "Content-Type: application/json" -d '{"query":"mutation { signIn(input: { email: \"asha@example.com\", password: \"chowkly-demo\" }) { token } }"}'
curl localhost:4000/graphql -H "Content-Type: application/json" -H "Authorization: Bearer <token>" -d '{"query":"{ me { name role } }"}'
```

## How it works

- **Token:** 32 random bytes, returned once. The `sessions` collection keeps only its SHA-256 hash, the user and
  `expiresAt` (7 days). MongoDB deletes expired sessions; reads also check the time, because that delete runs late.
- **Password:** stored as a salted scrypt hash. `passwordHash` is `select: false`, so only `findUserWithPassword` reads it.
- **Unknown email or wrong password:** same message, and a hash is checked either way so both take about as long.
- **Roles:** sign-up always makes a `CUSTOMER`. An admin is made only by `npm run create-admin -w api`.
- **Access:** resolvers call `requireUser(context.user)` or `requireAdmin(context.user)` first
  (`modules/users/users.service.ts`). A guest gets `UNAUTHENTICATED`; a customer on an admin operation gets `FORBIDDEN`.
