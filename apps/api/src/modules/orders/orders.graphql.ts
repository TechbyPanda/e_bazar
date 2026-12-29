import { ForbiddenError } from "#errors/AppError";
import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import * as productsRepository from "#modules/products/products.repository";
import { listProductsQuerySchema } from "#modules/products/products.validator";
import { requireUser } from "#modules/users/users.service";
import { USE_STORE_ORDER_MESSAGE } from "#modules/walkIns/walkIns.constants";
import { requireStoreStaff, requireWalkIn } from "#modules/walkIns/walkIns.service";
import type { Order } from "./orders.repository.ts";
import * as ordersService from "./orders.service.ts";
import {
  orderIdArgsSchema,
  placeOrderArgsSchema,
  placeStoreOrderArgsSchema,
} from "./orders.validator.ts";

export const typeDefs = /* GraphQL */ `
  enum OrderStatus {
    placed
    shipped
    delivered
  }

  "unpaid: cash on delivery, not delivered yet. waiting: for a payment at a gateway. expired: not paid in time, so the order is off."
  enum PaymentStatus {
    unpaid
    waiting
    paid
    expired
  }

  enum OrderChannel {
    ONLINE
    STORE
  }

  type OrderItem {
    productId: ID!
    name: String!
    "Price copied when the order was placed."
    pricePaise: Int!
    quantity: Int!
    lineTotalPaise: Int!
    "The product's picture today; null when the product is gone."
    imageUrl: String
  }

  type OrderDiscount {
    code: String!
    amountPaise: Int!
  }

  type OrderGiftCard {
    id: ID!
    last4: String!
    amountPaise: Int!
  }

  type Order {
    id: ID!
    items: [OrderItem!]!
    "Before discounts."
    subtotalPaise: Int!
    discounts: [OrderDiscount!]!
    "After discounts."
    totalPaise: Int!
    "What gift cards paid of totalPaise."
    giftCards: [OrderGiftCard!]!
    "What was left to pay after the gift cards."
    payablePaise: Int!
    name: String!
    phone: String!
    "null for a store order: the customer took the goods with them."
    address: String
    paymentMethod: PaymentMethod!
    paymentStatus: PaymentStatus!
    "Only while it waits for payment: after this moment it expires. ISO 8601, UTC."
    payBy: String
    status: OrderStatus!
    channel: OrderChannel!
    "The store that sold it; null for an online order."
    store: Store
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
    "Orders everything in the cart: checks and reduces stock, uses the coupons and gift cards, saves the order, empties the cart. expectedPaise: the payablePaise the shopper was shown; if it changed since, nothing is ordered (PRICE_CHANGED). paymentMethod: cash on delivery when left out; with a gateway the order waits for payment, see startPayment."
    placeOrder(input: PlaceOrderInput!, expectedPaise: Int, paymentMethod: PaymentMethod): Order!
    "Store staff only. Orders the cart of the walk-in in the Walk-In-Id header, paid at the counter or at a gateway, and ends the walk-in."
    placeStoreOrder(expectedPaise: Int, paymentMethod: PaymentMethod): Order!
  }
`;

// GraphQL calls imageUrl only when a query asks for it. Then one search finds the pictures of the whole order.
function withImages(items: Order["items"]) {
  let images: Promise<Map<string, string>> | undefined;
  const loadImages = () =>
    (images ??= productsRepository.findImageUrls(items.map((item) => item.productId)));
  return items.map((item) => ({
    ...item,
    imageUrl: async () => (await loadImages()).get(item.productId) ?? null,
  }));
}

export function toGraphqlOrder(order: Order) {
  return {
    ...order,
    items: withImages(order.items),
    createdAt: order.createdAt.toISOString(),
    payBy: order.payBy?.toISOString() ?? null,
  };
}

export const resolvers = {
  Order: {
    store: async ({ storeId }: Order, _args: unknown, context: GraphqlContext) => {
      if (!storeId) return null;
      const stores = await context.loadStores();
      return stores.find((store) => store.id === storeId) ?? null;
    },
  },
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
      if (user.role === "STORE_STAFF") throw new ForbiddenError(USE_STORE_ORDER_MESSAGE);
      const { input, paymentMethod, expectedPaise } = parseArgs(placeOrderArgsSchema, args);
      const payment = { chosen: paymentMethod, expectedPaise };
      return toGraphqlOrder(await ordersService.placeOrder(user.id, input, payment));
    },
    placeStoreOrder: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const staff = requireStoreStaff(context.user);
      const walkIn = await requireWalkIn(staff, context.walkInId);
      const { paymentMethod, expectedPaise } = parseArgs(placeStoreOrderArgsSchema, args);
      const payment = { chosen: paymentMethod, expectedPaise };
      return toGraphqlOrder(await ordersService.placeStoreOrder(staff, walkIn, payment));
    },
  },
};
