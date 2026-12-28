import type { GraphqlContext } from "../../graphql/context.ts";
import { parseArgs } from "../../graphql/errors.ts";
import { toGraphqlProduct } from "../products/products.graphql.ts";
import { listProductsQuerySchema } from "../products/products.validator.ts";
import { requireAdmin } from "../users/users.service.ts";
import * as adminService from "./admin.service.ts";

export const typeDefs = /* GraphQL */ `
  type AdminSummary {
    orderCount: Int!
    "Every order added up, in paise. Float: the total can outgrow Int (about ₹2.1 crore)."
    salesPaise: Float!
    "Products in the shop, without hidden ones."
    productCount: Int!
    customerCount: Int!
    "Products in the shop with 5 or fewer units left, the emptiest first; at most 10."
    lowStock: [AdminProduct!]!
  }

  type Customer {
    id: ID!
    name: String!
    email: String!
    "When they signed up. ISO 8601, UTC."
    createdAt: String!
    orderCount: Int!
  }

  type CustomerPage {
    items: [Customer!]!
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
  }

  extend type Query {
    "Admin only."
    adminSummary: AdminSummary!
    "Admin only. Newest first; admins aren't listed. page ≥ 1, limit 1–50."
    adminCustomers(page: Int = 1, limit: Int = 20): CustomerPage!
  }
`;

export const resolvers = {
  Query: {
    adminSummary: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const summary = await adminService.getSummary();
      return { ...summary, lowStock: summary.lowStock.map(toGraphqlProduct) };
    },
    adminCustomers: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const customerPage = await adminService.listCustomers(
        parseArgs(listProductsQuerySchema, args),
      );
      const items = customerPage.items.map((customer) => ({
        ...customer,
        createdAt: customer.createdAt.toISOString(),
      }));
      return { ...customerPage, items };
    },
  },
};
