import type { GraphqlContext } from "../../graphql/context.ts";
import { parseArgs } from "../../graphql/errors.ts";
import { requireAdmin } from "../users/users.service.ts";
import { toGraphqlOrder } from "./orders.graphql.ts";
import * as ordersService from "./orders.service.ts";
import { advanceOrderArgsSchema, listOrdersArgsSchema } from "./orders.validator.ts";

// The admin's side of orders. Every resolver here starts with requireAdmin.
export const typeDefs = /* GraphQL */ `
  type OrderPage {
    items: [Order!]!
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
  }

  extend type Query {
    "Admin only. Everyone's orders, newest first; status: only those. page ≥ 1, limit 1–50."
    adminOrders(page: Int = 1, limit: Int = 20, status: OrderStatus): OrderPage!
  }

  extend type Mutation {
    "Admin only. One step forward: placed → shipped → delivered. Anything else is a VALIDATION_ERROR."
    advanceOrder(id: ID!, to: OrderStatus!): Order!
  }
`;

export const resolvers = {
  Query: {
    adminOrders: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const orderPage = await ordersService.listOrders(parseArgs(listOrdersArgsSchema, args));
      return { ...orderPage, items: orderPage.items.map(toGraphqlOrder) };
    },
  },
  Mutation: {
    advanceOrder: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, to } = parseArgs(advanceOrderArgsSchema, args);
      return toGraphqlOrder(await ordersService.advanceOrder(id, to));
    },
  },
};
