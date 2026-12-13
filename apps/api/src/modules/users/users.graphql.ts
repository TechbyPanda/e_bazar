import type { GraphqlContext } from "../../graphql/context.ts";
import * as usersService from "./users.service.ts";

export const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    name: String!
    email: String!
    phone: String!
    address: String!
  }

  extend type Query {
    "The signed-in user (the demo buyer until sign-in exists)."
    me: User!
  }
`;

export const resolvers = {
  Query: {
    me: (_parent: unknown, _args: unknown, context: GraphqlContext) =>
      usersService.requireUser(context.userId),
  },
};
