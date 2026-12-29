import { z } from "zod";
import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { PAYMENT_METHODS } from "#modules/orders/orders.constants";
import { toGraphqlOrder } from "#modules/orders/orders.graphql";
import { requireUser } from "#modules/users/users.service";
import { findGateway, listGatewayMethods } from "./gateways/index.ts";
import type { Payment } from "./payments.repository.ts";
import * as paymentsService from "./payments.service.ts";

export const typeDefs = /* GraphQL */ `
  "COD: cash on delivery. COUNTER: paid in the store. The others are gateways."
  enum PaymentMethod {
    ${PAYMENT_METHODS.join("\n    ")}
  }

  "One try to pay an order at a gateway."
  type Payment {
    method: PaymentMethod!
    "The gateway's own id for it."
    gatewayRef: String!
    amountPaise: Int!
    "For gateways whose code runs in the browser."
    publicKey: String
  }

  extend type Query {
    "What the signed-in user can pay with. Cash comes first; a gateway only when its settings are there."
    paymentMethods: [PaymentMethod!]!
    "The payment of your own order that can still be finished; null when there is none."
    startedPayment(orderId: ID!): Payment
  }

  extend type Mutation {
    "For an order that waits for payment. null: it doesn't need one any more. Asking again gives the same payment."
    startPayment(orderId: ID!, method: PaymentMethod!): Payment
    "Asks the gateway whether your order was paid. Call it when the buyer comes back."
    confirmPayment(orderId: ID!): Order!
    "Instead of paying online: cash on delivery, or at the counter for a store order."
    payWithCash(orderId: ID!): Order!
    "Only with the demo gateway: the buyer pays, or the payment fails."
    finishDemoPayment(orderId: ID!, succeed: Boolean!): Order!
  }
`;

const orderArgsSchema = z.strictObject({ orderId: z.string() });
const startArgsSchema = orderArgsSchema.extend({ method: z.enum(PAYMENT_METHODS) });
const finishDemoArgsSchema = orderArgsSchema.extend({ succeed: z.boolean() });

function toGraphqlPayment(payment: Payment | null) {
  return (
    payment && {
      method: payment.gateway,
      gatewayRef: payment.gatewayRef,
      amountPaise: payment.amountPaise,
      publicKey: findGateway(payment.gateway)?.publicKey ?? null,
    }
  );
}

export const resolvers = {
  Query: {
    paymentMethods: (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      const { role } = requireUser(context.user);
      return [role === "STORE_STAFF" ? "COUNTER" : "COD", ...listGatewayMethods()];
    },
    startedPayment: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { orderId } = parseArgs(orderArgsSchema, args);
      return toGraphqlPayment(await paymentsService.getStartedPayment(user.id, orderId));
    },
  },
  Mutation: {
    startPayment: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { orderId, method } = parseArgs(startArgsSchema, args);
      return toGraphqlPayment(await paymentsService.startPayment(user.id, orderId, method));
    },
    confirmPayment: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { orderId } = parseArgs(orderArgsSchema, args);
      return toGraphqlOrder(await paymentsService.confirmPayment(user.id, orderId));
    },
    payWithCash: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { orderId } = parseArgs(orderArgsSchema, args);
      return toGraphqlOrder(await paymentsService.payWithCash(user.id, orderId));
    },
    finishDemoPayment: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { orderId, succeed } = parseArgs(finishDemoArgsSchema, args);
      return toGraphqlOrder(await paymentsService.finishDemoPayment(user.id, orderId, succeed));
    },
  },
};
