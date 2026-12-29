import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { requireAdmin } from "#modules/users/users.service";
import type { Coupon } from "./coupons.repository.ts";
import * as couponsService from "./coupons.service.ts";
import { createCouponArgsSchema, setCouponActiveArgsSchema } from "./coupons.validator.ts";

// For the admin: every resolver here starts with requireAdmin. Shoppers use applyCoupon (cart module).
export const typeDefs = /* GraphQL */ `
  enum CouponKind {
    "One per order."
    MAIN
    "Up to three per order, also next to a main one."
    EXTRA
  }

  type Coupon {
    id: ID!
    code: String!
    kind: CouponKind!
    "Either percent or amountPaise is set."
    percent: Int
    amountPaise: Int
    "The most a percentage takes off; null: no limit of its own."
    maxDiscountPaise: Int
    minOrderPaise: Int!
    "ISO 8601, UTC. null: at once."
    startsAt: String
    "ISO 8601, UTC. null: never ends."
    endsAt: String
    "null: no limit."
    maxUses: Int
    usedCount: Int!
    isActive: Boolean!
  }

  input CouponInput {
    "3 to 12 letters or digits; saved in capitals."
    code: String!
    kind: CouponKind!
    "1 to 50. Set either percent or amountPaise."
    percent: Int
    amountPaise: Int
    maxDiscountPaise: Int
    minOrderPaise: Int
    "With an offset, e.g. 2026-12-31T00:00:00+05:30."
    startsAt: String
    endsAt: String
    maxUses: Int
  }

  extend type Query {
    "Admin only. Newest first."
    coupons: [Coupon!]!
  }

  extend type Mutation {
    "Admin only."
    createCoupon(input: CouponInput!): Coupon!
    "Admin only. Orders that used it keep their discount."
    setCouponActive(id: ID!, isActive: Boolean!): Coupon!
  }
`;

function toGraphqlCoupon(coupon: Coupon) {
  return {
    ...coupon,
    startsAt: coupon.startsAt?.toISOString() ?? null,
    endsAt: coupon.endsAt?.toISOString() ?? null,
  };
}

export const resolvers = {
  Query: {
    coupons: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return (await couponsService.listCoupons()).map(toGraphqlCoupon);
    },
  },
  Mutation: {
    createCoupon: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { input } = parseArgs(createCouponArgsSchema, args);
      return toGraphqlCoupon(await couponsService.createCoupon(input));
    },
    setCouponActive: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, isActive } = parseArgs(setCouponActiveArgsSchema, args);
      return toGraphqlCoupon(await couponsService.setCouponActive(id, isActive));
    },
  },
};
