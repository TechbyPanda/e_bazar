import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { signUpArgsSchema } from "#modules/auth/auth.validator";
import { requireAdmin } from "#modules/users/users.service";
import * as accountsService from "./accounts.service.ts";
import { setUserPasswordArgsSchema } from "./accounts.validator.ts";

// Every resolver here starts with requireAdmin.
export const typeDefs = /* GraphQL */ `
  extend type Mutation {
    "Admin only. The same rules as signUp, but signs nobody in."
    createCustomer(input: SignUpInput!): User!
    "Admin only. Signs the account out everywhere. NOT_FOUND for an admin's account."
    setUserPassword(id: ID!, password: String!): User!
  }
`;

export const resolvers = {
  Mutation: {
    createCustomer: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return accountsService.createCustomer(parseArgs(signUpArgsSchema, args).input);
    },
    setUserPassword: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, password } = parseArgs(setUserPasswordArgsSchema, args);
      return accountsService.setUserPassword(id, password);
    },
  },
};
