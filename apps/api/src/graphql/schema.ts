import { GraphQLError } from "graphql";
import { createSchema, createYoga, maskError, type MaskError } from "graphql-yoga";
import { env } from "../config/env.ts";
import { ERROR_CODES, INTERNAL_ERROR_MESSAGE } from "../errors/errorCodes.ts";
import * as products from "../modules/products/products.graphql.ts";

export const GRAPHQL_ENDPOINT = "/graphql";

// One schema built from every module's type definitions and resolvers.
const schema = createSchema({
  typeDefs: [products.typeDefs],
  resolvers: [products.resolvers],
});

// GraphQLErrors our resolvers throw (e.g. VALIDATION_ERROR) pass through unchanged. Anything else is
// unexpected: log the real error and send only the generic message, as errorHandler does for REST.
// Yoga's default would add the original message and stack in development; ours never does.
const maskUnexpectedError: MaskError = (error, message) => {
  if (maskError(error, message, false) === error) return error as GraphQLError;

  const graphqlError = error instanceof GraphQLError ? error : undefined;
  // Replaced by the structured logger in a later milestone.
  console.error(graphqlError?.originalError ?? error);
  return new GraphQLError(message, {
    nodes: graphqlError?.nodes,
    path: graphqlError?.path,
    extensions: { code: ERROR_CODES.INTERNAL_ERROR },
  });
};

export const yoga = createYoga({
  schema,
  graphqlEndpoint: GRAPHQL_ENDPOINT,
  maskedErrors: { errorMessage: INTERNAL_ERROR_MESSAGE, maskError: maskUnexpectedError },
  // GraphiQL (the in-browser query editor) is a development tool; production doesn't serve it.
  graphiql: env.NODE_ENV !== "production",
});
