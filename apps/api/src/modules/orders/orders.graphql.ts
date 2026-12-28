import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { listProductsQuerySchema } from "#modules/products/products.validator";
import { requireUser } from "#modules/users/users.service";
import type { Order } from "./orders.repository.ts";
import * as ordersService from "./orders.service.ts";
import { orderIdArgsSchema, placeOrderArgsSchema } from "./orders.validator.ts";

export const typeDefs = /* GraphQL */ `
  enum OrderStatus {
    placed
    shipped
    delivered
  }

  type OrderItem {
    productId: ID!
    name: String!
    "Price copied when the order was placed."
    pricePaise: Int!
    quantity: Int!
    lineTotalPaise: Int!
  }

  type Order {
    id: ID!
    items: [OrderItem!]!
    totalPaise: Int!
    name: String!
    phone: String!
    address: String!
    "COD (cash on delivery) for now."
    paymentMethod: String!
    status: OrderStatus!
    "ISO 8601, UTC."
    createdAt: String!
  }

  type OrderPage {
    items: [Order!]!
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
  }

  input PlaceOrderInput {
    name: String!
    "10 digits."
    phone: String!
    address: String!
  }

  extend type Query {
    "null when it doesn't exist or isn't the signed-in user's."
    order(id: ID!): Order
    "The signed-in user's orders, newest first. page ≥ 1, limit 1–50."
    myOrders(page: Int = 1, limit: Int = 20): OrderPage!
  }

  extend type Mutation {
    "Orders everything in the cart: checks and reduces stock, saves the order, empties the cart."
    placeOrder(input: PlaceOrderInput!): Order!
  }
`;

export function toGraphqlOrder(order: Order) {
  return { ...order, createdAt: order.createdAt.toISOString() };
}

export const resolvers = {
  Query: {
    order: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { id } = parseArgs(orderIdArgsSchema, args);
      const order = await ordersService.getOrder(user.id, id);
      return order && toGraphqlOrder(order);
    },
    myOrders: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const paging = parseArgs(listProductsQuerySchema, args);
      const orderPage = await ordersService.listOrdersOfUser(user.id, paging);
      return { ...orderPage, items: orderPage.items.map(toGraphqlOrder) };
    },
  },
  Mutation: {
    placeOrder: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { input } = parseArgs(placeOrderArgsSchema, args);
      return toGraphqlOrder(await ordersService.placeOrder(user.id, input));
    },
  },
};
