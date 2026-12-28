import type { GraphqlContext } from "#graphql/context";
import * as storesRepository from "#modules/stores/stores.repository";
import type { User } from "./users.repository.ts";

export const typeDefs = /* GraphQL */ `
  enum Role {
    CUSTOMER
    ADMIN
    STORE_STAFF
    ANALYTICS
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    "Only for STORE_STAFF: the store this login belongs to."
    store: Store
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
  User: {
    store: (user: User) => (user.storeId ? storesRepository.findStoreById(user.storeId) : null),
  },
  Query: {
    me: (_parent: unknown, _args: unknown, context: GraphqlContext) => context.user,
  },
};
