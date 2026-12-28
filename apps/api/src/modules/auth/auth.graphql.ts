import { parseArgs } from "#graphql/errors";
import type { AuthResult } from "./auth.service.ts";
import * as authService from "./auth.service.ts";
import { refreshTokenArgsSchema, signInArgsSchema, signUpArgsSchema } from "./auth.validator.ts";

export const typeDefs = /* GraphQL */ `
  type AuthResult {
    user: User!
    "Send it as Authorization: Bearer <accessToken>. Works for 15 minutes."
    accessToken: String!
    "ISO 8601, UTC."
    accessExpiresAt: String!
    "Swap it for a new pair with refreshSession. Works once, within 7 days."
    refreshToken: String!
    "ISO 8601, UTC."
    refreshExpiresAt: String!
  }

  input SignUpInput {
    name: String!
    email: String!
    "8 to 128 characters."
    password: String!
  }

  input SignInInput {
    email: String!
    password: String!
  }

  extend type Mutation {
    "Creates a customer account and signs it in."
    signUp(input: SignUpInput!): AuthResult!
    signIn(input: SignInInput!): AuthResult!
    "A new pair of tokens. UNAUTHENTICATED: sign in again."
    refreshSession(refreshToken: String!): AuthResult!
    "Ends the sign-in this refresh token belongs to."
    signOut(refreshToken: String!): Boolean!
  }
`;

function toGraphqlAuthResult(result: AuthResult) {
  return {
    ...result,
    accessExpiresAt: result.accessExpiresAt.toISOString(),
    refreshExpiresAt: result.refreshExpiresAt.toISOString(),
  };
}

export const resolvers = {
  Mutation: {
    signUp: async (_parent: unknown, args: unknown) => {
      const { input } = parseArgs(signUpArgsSchema, args);
      return toGraphqlAuthResult(await authService.signUp(input));
    },
    signIn: async (_parent: unknown, args: unknown) => {
      const { input } = parseArgs(signInArgsSchema, args);
      return toGraphqlAuthResult(await authService.signIn(input));
    },
    refreshSession: async (_parent: unknown, args: unknown) => {
      const { refreshToken } = parseArgs(refreshTokenArgsSchema, args);
      return toGraphqlAuthResult(await authService.refreshSession(refreshToken));
    },
    signOut: async (_parent: unknown, args: unknown) => {
      const { refreshToken } = parseArgs(refreshTokenArgsSchema, args);
      await authService.signOut(refreshToken);
      return true;
    },
  },
};
