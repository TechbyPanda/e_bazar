import type { GraphqlContext } from "#graphql/context";
import { parseArgs } from "#graphql/errors";
import { requireAdmin } from "#modules/users/users.service";
import type { AdminGiftCard } from "./giftCards.service.ts";
import * as giftCardsService from "./giftCards.service.ts";
import { createGiftCardArgsSchema, setGiftCardActiveArgsSchema } from "./giftCards.validator.ts";

// For the admin: every resolver here starts with requireAdmin. Shoppers use applyGiftCard (cart module).
export const typeDefs = /* GraphQL */ `
  type GiftCard {
    id: ID!
    "The end of the code, to recognise the card. The full code can't be read again."
    last4: String!
    amountPaise: Int!
    "What is left on it."
    balancePaise: Int!
    "null: works for anyone who has the code."
    customerEmail: String
    "ISO 8601, UTC. null: never expires."
    expiresAt: String
    isActive: Boolean!
  }

  type CreatedGiftCard {
    giftCard: GiftCard!
    "Shown this once: only a hash of it is stored."
    code: String!
  }

  input GiftCardInput {
    "₹1 to ₹10,000."
    amountPaise: Int!
    "Only this customer can use it. Without it, anyone who has the code can."
    customerEmail: String
    "With an offset, e.g. 2027-01-01T00:00:00+05:30."
    expiresAt: String
  }

  extend type Query {
    "Admin only. Newest first."
    giftCards: [GiftCard!]!
  }

  extend type Mutation {
    "Admin only."
    createGiftCard(input: GiftCardInput!): CreatedGiftCard!
    "Admin only. The money on a card that is off stays on it."
    setGiftCardActive(id: ID!, isActive: Boolean!): GiftCard!
  }
`;

function toGraphqlGiftCard(card: AdminGiftCard) {
  return { ...card, expiresAt: card.expiresAt?.toISOString() ?? null };
}

export const resolvers = {
  Query: {
    giftCards: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      return (await giftCardsService.listGiftCards()).map(toGraphqlGiftCard);
    },
  },
  Mutation: {
    createGiftCard: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { input } = parseArgs(createGiftCardArgsSchema, args);
      const { giftCard, code } = await giftCardsService.createGiftCard(input);
      return { giftCard: toGraphqlGiftCard(giftCard), code };
    },
    setGiftCardActive: async (_parent: unknown, args: unknown, context: GraphqlContext) => {
      requireAdmin(context.user);
      const { id, isActive } = parseArgs(setGiftCardActiveArgsSchema, args);
      return toGraphqlGiftCard(await giftCardsService.setGiftCardActive(id, isActive));
    },
  },
};
