import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import type { WalkIn } from "./walkIns.repository.ts";
import * as walkInsRepository from "./walkIns.repository.ts";
import * as walkInsService from "./walkIns.service.ts";
import { openWalkInArgsSchema, walkInIdArgsSchema } from "./walkIns.validator.ts";

// Every resolver here starts with requireStoreStaff.
export const typeDefs = /* GraphQL */ `
  type WalkIn {
    id: ID!
    name: String!
    phone: String!
    "Sum of the quantities in their cart."
    itemCount: Int!
    "When they came in. ISO 8601, UTC."
    openedAt: String!
  }

  input WalkInInput {
    name: String!
    "10 digits."
    phone: String!
  }

  extend type Query {
    "Store staff only. The customers this store is serving now, in the order they came in."
    walkIns: [WalkIn!]!
  }

  extend type Mutation {
    "Store staff only. Send the new id as the Walk-In-Id header to fill this customer's cart."
    openWalkIn(input: WalkInInput!): WalkIn!
    "Store staff only. The customer left without buying."
    closeWalkIn(id: ID!): Boolean!
  }
`;

export const resolvers = {
  WalkIn: {
    openedAt: ({ openedAt }: WalkIn) => openedAt.toISOString(),
  },
  Query: {
    walkIns: (_parent: unknown, _args: unknown, context: GraphqlContext) =>
      walkInsRepository.listOpenWalkIns(walkInsService.requireStoreStaff(context.user).storeId),
  },
  Mutation: {
    openWalkIn: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const { storeId } = walkInsService.requireStoreStaff(context.user);
      const { input } = parseArgs(openWalkInArgsSchema, args);
      return walkInsRepository.createWalkIn({ ...input, storeId });
    },
    closeWalkIn: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const staff = walkInsService.requireStoreStaff(context.user);
      await walkInsService.closeWalkIn(staff, parseArgs(walkInIdArgsSchema, args).id);
      return true;
    },
  },
};
