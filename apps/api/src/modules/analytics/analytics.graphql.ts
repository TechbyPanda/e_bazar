import { z } from "zod";
import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { REPORT_DAYS } from "./analytics.constants.ts";
import * as analyticsService from "./analytics.service.ts";

// Totals are Float: they can outgrow Int (about ₹2.1 crore in paise).
export const typeDefs = /* GraphQL */ `
  type DaySales {
    "The day in India, such as 2026-12-28."
    day: String!
    totalPaise: Float!
    orderCount: Int!
  }

  type SourceSales {
    "null: sold online."
    storeId: ID
    name: String!
    totalPaise: Float!
    orderCount: Int!
  }

  type ProductSales {
    productId: ID!
    name: String!
    quantity: Int!
    totalPaise: Float!
  }

  type PaymentMethodSales {
    paymentMethod: PaymentMethod!
    totalPaise: Float!
    orderCount: Int!
  }

  type SalesReport {
    totalPaise: Float!
    orderCount: Int!
    "0 when there are no orders."
    averagePaise: Float!
    "Every day of the period, oldest first, also those without sales."
    byDay: [DaySales!]!
    "Online and each store, the highest sales first."
    bySource: [SourceSales!]!
    "Only the ways that were used."
    byPaymentMethod: [PaymentMethodSales!]!
    "At most 5, by units sold."
    bestSellers: [ProductSales!]!
  }

  extend type Query {
    "Admin and analytics only. days: 7, 30 or 90, today included. Never names a customer."
    salesReport(days: Int = 30): SalesReport!
  }
`;

const salesReportArgsSchema = z.strictObject({
  days: z.literal(REPORT_DAYS, { error: "must be 7, 30 or 90" }),
});

export const resolvers = {
  Query: {
    salesReport: (_parent: unknown, args: unknown, context: GraphqlContext) => {
      analyticsService.requireReportAccess(context.user);
      return analyticsService.getSalesReport(parseArgs(salesReportArgsSchema, args).days);
    },
  },
};
