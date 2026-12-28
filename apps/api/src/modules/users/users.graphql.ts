import type { GraphqlContext } from "../../graphql/context.ts";
import * as usersRepository from "./users.repository.ts";

export const typeDefs = /* GraphQL */ `
  enum Role {
    CUSTOMER
    ADMIN
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    "null until known."
    phone: String
    "null until known."
    address: String
  }

  extend type Query {
    "The signed-in user; null for a guest."
    me: User
  }
`;

export const resolvers = {
  Query: {
    me: (_parent: unknown, _args: unknown, context: GraphqlContext) =>
      usersRepository.findUserById(context.userId),
  },
};
