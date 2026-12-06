import { createSchema, createYoga } from "graphql-yoga";
import { env } from "../config/env.ts";
import * as products from "../modules/products/products.graphql.ts";

export const GRAPHQL_ENDPOINT = "/graphql";

// One schema built from every module's type definitions and resolvers.
const schema = createSchema({
  typeDefs: [products.typeDefs],
  resolvers: [products.resolvers],
});

export const yoga = createYoga({
  schema,
  graphqlEndpoint: GRAPHQL_ENDPOINT,
  // GraphiQL (the in-browser query editor) is a development tool; production doesn't serve it.
  graphiql: env.NODE_ENV !== "production",
});
