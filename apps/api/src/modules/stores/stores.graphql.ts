import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { requireAdmin } from "#modules/users/users.service";
import * as storesService from "./stores.service.ts";
import { createAccountArgsSchema, setStoreActiveArgsSchema } from "./stores.validator.ts";

// Every resolver here starts with requireAdmin.
export const typeDefs = /* GraphQL */ `
  type Store {
    id: ID!
    name: String!
  }

  type AdminStore {
    id: ID!
    name: String!
    "false: its login can't be used."
    isActive: Boolean!
    "What the store's staff sign in with."
    email: String!
    "The account behind that email, for setUserPassword. null: the store has no login."
    loginId: ID
  }

  type StaffAccount {
    id: ID!
    name: String!
    email: String!
  }

  input AccountInput {
    "At most 60 characters."
    name: String!
    email: String!
    "8 to 128 characters."
    password: String!
  }

  extend type Query {
    "Admin only. By name, also the ones that are turned off."
    stores: [AdminStore!]!
    "Admin only. The accounts that can see sales reports."
    analyticsUsers: [StaffAccount!]!
  }

  extend type Mutation {
    "Admin only. Makes the store and its login."
    createStore(input: AccountInput!): AdminStore!
    "Admin only. false signs the store out; its orders stay."
    setStoreActive(id: ID!, isActive: Boolean!): Store!
    "Admin only."
    createAnalyticsUser(input: AccountInput!): StaffAccount!
  }
`;

export const resolvers = {
  Query: {
    stores: (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return storesService.listStores();
    },
    analyticsUsers: (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return storesService.listAnalyticsUsers();
    },
  },
  Mutation: {
    createStore: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return storesService.createStore(parseArgs(createAccountArgsSchema, args).input);
    },
    setStoreActive: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, isActive } = parseArgs(setStoreActiveArgsSchema, args);
      return storesService.setStoreActive(id, isActive);
    },
    createAnalyticsUser: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return storesService.createAnalyticsUser(parseArgs(createAccountArgsSchema, args).input);
    },
  },
};
