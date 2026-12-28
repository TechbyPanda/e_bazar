import type { GraphqlContext } from "../../graphql/context.ts";
import { parseArgs } from "../../graphql/errors.ts";
import { requireAdmin } from "../users/users.service.ts";
import { toGraphqlProduct } from "./products.graphql.ts";
import * as productsService from "./products.service.ts";
import {
  adjustStockArgsSchema,
  createProductArgsSchema,
  searchProductsQuerySchema,
  setProductHiddenArgsSchema,
  updateProductArgsSchema,
} from "./products.validator.ts";

// The admin's side of products. Every resolver here starts with requireAdmin.
export const typeDefs = /* GraphQL */ `
  "A product as the admin sees it. Shoppers only ever get Product, without hidden ones."
  type AdminProduct {
    id: ID!
    name: String!
    description: String!
    pricePaise: Int!
    imageUrl: String!
    stock: Int!
    isHidden: Boolean!
    "ISO 8601, UTC."
    createdAt: String!
  }

  type AdminProductPage {
    items: [AdminProduct!]!
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
  }

  input ProductInput {
    "1–120 characters."
    name: String!
    "At most 2000 characters; may be empty."
    description: String!
    "Paise, from 1 to 10000000 (₹1,00,000)."
    pricePaise: Int!
    "Must start with https://."
    imageUrl: String!
    "0–10000."
    stock: Int!
  }

  "Everything except the stock, which only changes through adjustStock."
  input ProductDetailsInput {
    name: String!
    description: String!
    pricePaise: Int!
    imageUrl: String!
  }

  extend type Query {
    "Admin only. Newest first, hidden products included. Same paging and search rules as productPage."
    adminProducts(page: Int = 1, limit: Int = 20, search: String): AdminProductPage!
    "Admin only. null when no product has this id."
    adminProduct(id: ID!): AdminProduct
  }

  extend type Mutation {
    "Admin only."
    createProduct(input: ProductInput!): AdminProduct!
    "Admin only."
    updateProduct(id: ID!, input: ProductDetailsInput!): AdminProduct!
    "Admin only. Adds to the current stock: 20 or -3. Never goes below 0."
    adjustStock(id: ID!, change: Int!): AdminProduct!
    "Admin only. A hidden product leaves the shop, the search and carts; past orders keep it."
    setProductHidden(id: ID!, isHidden: Boolean!): AdminProduct!
  }
`;

type ProductArgs = { id: string };

export const resolvers = {
  Query: {
    adminProducts: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const productPage = await productsService.listAdminProducts(
        parseArgs(searchProductsQuerySchema, args),
      );
      return { ...productPage, items: productPage.items.map(toGraphqlProduct) };
    },
    adminProduct: async (_parent: unknown, { id }: ProductArgs, context: GraphqlContext) => {
      requireAdmin(context.user);
      const product = await productsService.findAdminProduct(id);
      return product && toGraphqlProduct(product);
    },
  },
  Mutation: {
    createProduct: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { input } = parseArgs(createProductArgsSchema, args);
      return toGraphqlProduct(await productsService.createProduct(input));
    },
    updateProduct: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, input } = parseArgs(updateProductArgsSchema, args);
      return toGraphqlProduct(await productsService.updateProduct(id, input));
    },
    adjustStock: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, change } = parseArgs(adjustStockArgsSchema, args);
      return toGraphqlProduct(await productsService.adjustStock(id, change));
    },
    setProductHidden: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, isHidden } = parseArgs(setProductHiddenArgsSchema, args);
      return toGraphqlProduct(await productsService.setProductHidden(id, isHidden));
    },
  },
};
