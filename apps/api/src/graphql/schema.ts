import { GraphQLError } from "graphql";
import { createSchema, createYoga, maskError, type MaskError } from "graphql-yoga";
import { env } from "#config/env";
import { AppError } from "#errors/AppError";
import { ERROR_CODES, INTERNAL_ERROR_MESSAGE } from "#errors/errorCodes";
import * as accounts from "#modules/accounts/accounts.graphql";
import * as admin from "#modules/admin/admin.graphql";
import * as analytics from "#modules/analytics/analytics.graphql";
import * as auth from "#modules/auth/auth.graphql";
import * as cart from "#modules/cart/cart.graphql";
import * as coupons from "#modules/coupons/coupons.graphql";
import * as giftCards from "#modules/giftCards/giftCards.graphql";
import * as adminOrders from "#modules/orders/orders.admin.graphql";
import * as orders from "#modules/orders/orders.graphql";
import * as payments from "#modules/payments/payments.graphql";
import * as adminProducts from "#modules/products/products.admin.graphql";
import * as products from "#modules/products/products.graphql";
import * as stores from "#modules/stores/stores.graphql";
import * as users from "#modules/users/users.graphql";
import * as walkIns from "#modules/walkIns/walkIns.graphql";
import { createContext } from "./context.ts";

export const GRAPHQL_ENDPOINT = "/graphql";

// One schema built from every module's type definitions and resolvers.
const modules = [
  products,
  users,
  auth,
  cart,
  coupons,
  giftCards,
  orders,
  payments,
  stores,
  accounts,
  walkIns,
  adminProducts,
  adminOrders,
  admin,
  analytics,
];
const schema = createSchema({
  typeDefs: modules.map((module) => module.typeDefs),
  resolvers: modules.map((module) => module.resolvers),
});

// GraphQLErrors our resolvers throw (e.g. VALIDATION_ERROR) pass through unchanged. Anything else is
// unexpected: log the real error and send only the generic message, as errorHandler does for REST.
// Yoga's default would add the original message and stack in development; ours never does.
const maskUnexpectedError: MaskError = (error, message) => {
  if (maskError(error, message, false) === error) return error as GraphQLError;

  const graphqlError = error instanceof GraphQLError ? error : undefined;
  const original = graphqlError?.originalError ?? error;

  // Expected failures a service threw (OUT_OF_STOCK, NOT_FOUND, …): their message and code are safe to send.
  if (original instanceof AppError) {
    return new GraphQLError(original.message, {
      nodes: graphqlError?.nodes,
      path: graphqlError?.path,
      extensions: { code: original.code },
    });
  }

  // Replaced by the structured logger in a later milestone.
  console.error(original);
  return new GraphQLError(message, {
    nodes: graphqlError?.nodes,
    path: graphqlError?.path,
    extensions: { code: ERROR_CODES.INTERNAL_ERROR },
  });
};

export const yoga = createYoga({
  schema,
  graphqlEndpoint: GRAPHQL_ENDPOINT,
  context: createContext,
  maskedErrors: { errorMessage: INTERNAL_ERROR_MESSAGE, maskError: maskUnexpectedError },
  // GraphiQL (the in-browser query editor) is a development tool; production doesn't serve it.
  graphiql: env.NODE_ENV !== "production",
});
