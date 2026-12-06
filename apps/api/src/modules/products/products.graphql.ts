import { GraphQLError } from "graphql";
import type { z } from "zod";
import { NotFoundError } from "../../errors/AppError.ts";
import { ERROR_CODES } from "../../errors/errorCodes.ts";
import type { Product } from "./products.repository.ts";
import * as productsService from "./products.service.ts";
import { listProductsQuerySchema } from "./products.validator.ts";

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

  type ProductPage {
    items: [Product!]!
    page: Int!
    limit: Int!
    "Number of products in the whole list."
    total: Int!
    "ceil(total / limit); 0 when there are no products."
    totalPages: Int!
  }

  type Query {
    "Newest first. limit: 1–50, default 20 (same rules as GET /api/v1/products)."
    products(limit: Int = 20): [Product!]! @deprecated(reason: "Use productPage.")
    "Newest first. page ≥ 1 (default 1), limit 1–50 (default 20). Same rules as GET /api/v1/products."
    productPage(page: Int = 1, limit: Int = 20): ProductPage!
    "null when no product has this id (including ids that can't exist)."
    product(id: ID!): Product
  }
`;

type ProductsArgs = { limit?: number | null };
type ProductPageArgs = { page?: number | null; limit?: number | null };
type ProductArgs = { id: string };

// "limit must be a whole number between 1 and 50": the field name plus the same Zod message REST sends.
function toValidationError(error: z.ZodError) {
  const message = error.issues
    .map((issue) => `${issue.path.join(".")} ${issue.message}`)
    .join("; ");
  return new GraphQLError(message, { extensions: { code: ERROR_CODES.VALIDATION_ERROR } });
}

// createdAt leaves as ISO 8601 text, the same as the REST response, not as the library's Date conversion.
function toGraphqlProduct(product: Product) {
  return { ...product, createdAt: product.createdAt.toISOString() };
}

export const resolvers = {
  Query: {
    // Like a controller: check the input with the REST schema, call one service function, shape the result.
    products: async (_parent: unknown, args: ProductsArgs) => {
      const result = listProductsQuerySchema.safeParse(args);
      if (!result.success) throw toValidationError(result.error);

      // products has no page argument, so result.data.page is the default first page.
      const { items } = await productsService.listProducts(result.data);
      return items.map(toGraphqlProduct);
    },

    productPage: async (_parent: unknown, args: ProductPageArgs) => {
      const result = listProductsQuerySchema.safeParse(args);
      if (!result.success) throw toValidationError(result.error);

      const productPage = await productsService.listProducts(result.data);
      return { ...productPage, items: productPage.items.map(toGraphqlProduct) };
    },

    // GraphQL's convention for "doesn't exist" is null, not an error; anything else still fails loudly.
    product: async (_parent: unknown, { id }: ProductArgs) => {
      try {
        return toGraphqlProduct(await productsService.getProduct(id));
      } catch (error) {
        if (error instanceof NotFoundError) return null;
        throw error;
      }
    },
  },
};
