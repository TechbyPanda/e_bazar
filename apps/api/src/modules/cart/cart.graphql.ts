import type { GraphqlContext } from "../../graphql/context.ts";
import { parseArgs } from "../../graphql/errors.ts";
import { toGraphqlProduct } from "../products/products.graphql.ts";
import { requireUser } from "../users/users.service.ts";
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
    totalPaise: Int!
  }

  extend type Query {
    "The signed-in user's cart; empty until something is added."
    cart: Cart!
  }

  type Mutation {
    "Adds to the quantity already in the cart. quantity: 1–10."
    addToCart(productId: ID!, quantity: Int = 1): Cart!
    "Sets the quantity, 1–10."
    updateCartItem(productId: ID!, quantity: Int!): Cart!
    removeFromCart(productId: ID!): Cart!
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
      toGraphqlCart(await cartService.getCart(requireUser(context.user).id)),
  },
  Mutation: {
    addToCart: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { productId, quantity } = parseArgs(cartItemArgsSchema, args);
      return toGraphqlCart(await cartService.addToCart(user.id, productId, quantity));
    },
    updateCartItem: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { productId, quantity } = parseArgs(cartItemArgsSchema, args);
      return toGraphqlCart(await cartService.updateCartItem(user.id, productId, quantity));
    },
    removeFromCart: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      const user = requireUser(context.user);
      const { productId } = parseArgs(removeFromCartArgsSchema, args);
      return toGraphqlCart(await cartService.removeFromCart(user.id, productId));
    },
  },
};
