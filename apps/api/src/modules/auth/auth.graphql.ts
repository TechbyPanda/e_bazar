import type { GraphqlContext } from "../../graphql/context.ts";
import { parseArgs } from "../../graphql/errors.ts";
import type { AuthResult } from "./auth.service.ts";
import * as authService from "./auth.service.ts";
import { signInArgsSchema, signUpArgsSchema } from "./auth.validator.ts";

export const typeDefs = /* GraphQL */ `
  type AuthResult {
    user: User!
    "Send it as Authorization: Bearer <token>. Shown only once."
    token: String!
    "ISO 8601, UTC."
    expiresAt: String!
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
    "Ends the session the request was sent with."
    signOut: Boolean!
  }
`;

function toGraphqlAuthResult(result: AuthResult) {
  return { ...result, expiresAt: result.expiresAt.toISOString() };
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
    signOut: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      if (context.token) await authService.signOut(context.token);
      return true;
    },
  },
};
