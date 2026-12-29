import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { toGraphqlProduct } from "#modules/products/products.graphql";
import { applyCouponArgsSchema, removeCouponArgsSchema } from "#modules/coupons/coupons.validator";
import {
  applyGiftCardArgsSchema,
  removeGiftCardArgsSchema,
} from "#modules/giftCards/giftCards.validator";
import { findCartOwner } from "#modules/walkIns/walkIns.service";
import type { Cart } from "./cart.service.ts";
import * as cartService from "./cart.service.ts";
import { cartItemArgsSchema, removeFromCartArgsSchema } from "./cart.validator.ts";

export const typeDefs = /* GraphQL */ `
  type CartItem {
    product: Product!
    quantity: Int!
    "product.pricePaise × quantity, at today's price."
    lineTotalPaise: Int!
  }

  type Cart {
    items: [CartItem!]!
    "Sum of the quantities (the Navbar count)."
    itemCount: Int!
    "Before discounts."
    subtotalPaise: Int!
    "In the order they are applied. One that stopped working stays, with its problem."
    discounts: [CartDiscount!]!
    discountPaise: Int!
    "After discounts."
    totalPaise: Int!
    "In the order they were added."
    giftCards: [CartGiftCard!]!
    giftCardPaise: Int!
    "What is left to pay: totalPaise without giftCardPaise."
    payablePaise: Int!
  }

  type CartGiftCard {
    id: ID!
    "The end of its code."
    last4: String!
    "What it pays of this order."
    amountPaise: Int!
    "Why it pays nothing right now; null when it works."
    problem: String
  }

  type CartDiscount {
    code: String!
    amountPaise: Int!
    "Why it takes nothing off right now; null when it works."
    problem: String
  }

  extend type Query {
    "The signed-in user's cart; empty until something is added. For store staff, every cart operation is about the walk-in in the Walk-In-Id header."
    cart: Cart!
  }

  type Mutation {
    "Adds to the quantity already in the cart. quantity: 1–10."
    addToCart(productId: ID!, quantity: Int = 1): Cart!
    "Sets the quantity, 1–10."
    updateCartItem(productId: ID!, quantity: Int!): Cart!
    removeFromCart(productId: ID!): Cart!
    "Any letter case. COUPON_NOT_COMBINABLE: there is a main coupon already; ask, then send replaceMain: true."
    applyCoupon(code: String!, replaceMain: Boolean = false): Cart!
    removeCoupon(code: String!): Cart!
    "16 letters and digits; dashes, spaces and letter case don't matter. The money is taken when ordering."
    applyGiftCard(code: String!): Cart!
    removeGiftCard(id: ID!): Cart!
  }
`;

function toGraphqlCart(cart: Cart) {
  return {
    ...cart,
    items: cart.items.map((item) => ({ ...item, product: toGraphqlProduct(item.product) })),
  };
}

export const resolvers = {
  Query: {
    cart: async (_parent: unknown, _args: unknown, context: GraphqlContext) =>
      toGraphqlCart(await cartService.getCart(await findCartOwner(context.user, context.walkInId))),
  },
  Mutation: {
    addToCart: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const { productId, quantity } = parseArgs(cartItemArgsSchema, args);
      return toGraphqlCart(await cartService.addToCart(owner, productId, quantity));
    },
    updateCartItem: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const { productId, quantity } = parseArgs(cartItemArgsSchema, args);
      return toGraphqlCart(await cartService.updateCartItem(owner, productId, quantity));
    },
    removeFromCart: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const { productId } = parseArgs(removeFromCartArgsSchema, args);
      return toGraphqlCart(await cartService.removeFromCart(owner, productId));
    },
    applyCoupon: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const input = parseArgs(applyCouponArgsSchema, args);
      return toGraphqlCart(await cartService.applyCoupon(owner, input));
    },
    removeCoupon: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const { code } = parseArgs(removeCouponArgsSchema, args);
      return toGraphqlCart(await cartService.removeCoupon(owner, code));
    },
    applyGiftCard: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const { code } = parseArgs(applyGiftCardArgsSchema, args);
      return toGraphqlCart(await cartService.applyGiftCard(owner, code));
    },
    removeGiftCard: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const owner = await findCartOwner(context.user, context.walkInId);
      const { id } = parseArgs(removeGiftCardArgsSchema, args);
      return toGraphqlCart(await cartService.removeGiftCard(owner, id));
    },
  },
};
