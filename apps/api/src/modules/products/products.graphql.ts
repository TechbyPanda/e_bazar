import { DEFAULT_LIMIT } from "../../constants/pagination.ts";
import type { Product } from "./products.repository.ts";
import * as productsService from "./products.service.ts";

// The products part of the GraphQL schema. graphql/schema.ts joins it with the other modules' parts.
export const typeDefs = /* GraphQL */ `
  type Product {
    id: ID!
    name: String!
    description: String!
    "Price in paise, a whole number (44900 = ₹449.00)."
    pricePaise: Int!
    imageUrl: String!
    "Units available; 0 means out of stock."
    stock: Int!
    "ISO 8601, UTC."
    createdAt: String!
  }

  type Query {
    "Newest first, at most 20."
    products: [Product!]!
  }
`;

// createdAt leaves as ISO 8601 text, the same as the REST response, not as the library's Date conversion.
function toGraphqlProduct(product: Product) {
  return { ...product, createdAt: product.createdAt.toISOString() };
}

export const resolvers = {
  Query: {
    // Like a controller: call one service function and shape what it returns.
    products: async () => {
      const products = await productsService.listProducts({ limit: DEFAULT_LIMIT });
      return products.map(toGraphqlProduct);
    },
  },
};
