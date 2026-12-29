import type { GiftCard, GiftCardInput } from "@/features/giftCards/giftCards.types";
import { postGraphql } from "@/lib/graphql";

const APPLY_GIFT_CARD_MUTATION =
  "mutation ApplyGiftCard($code: String!) { applyGiftCard(code: $code) { payablePaise } }";
const REMOVE_GIFT_CARD_MUTATION =
  "mutation RemoveGiftCard($id: ID!) { removeGiftCard(id: $id) { payablePaise } }";

// The API refuses these unless the signed-in user is an admin.
const GIFT_CARDS_QUERY =
  "query GiftCards { giftCards { id last4 amountPaise balancePaise customerEmail expiresAt isActive } }";
const CREATE_GIFT_CARD_MUTATION =
  "mutation CreateGiftCard($input: GiftCardInput!) { createGiftCard(input: $input) { code } }";
const SET_GIFT_CARD_ACTIVE_MUTATION =
  "mutation SetGiftCardActive($id: ID!, $isActive: Boolean!) { setGiftCardActive(id: $id, isActive: $isActive) { id } }";

export async function applyGiftCard(code: string): Promise<void> {
  await postGraphql("apply gift card", APPLY_GIFT_CARD_MUTATION, { code });
}

export async function removeGiftCard(id: string): Promise<void> {
  await postGraphql("remove gift card", REMOVE_GIFT_CARD_MUTATION, { id });
}

export async function getGiftCards(): Promise<GiftCard[]> {
  return (await postGraphql<{ giftCards: GiftCard[] }>("gift cards", GIFT_CARDS_QUERY)).giftCards;
}

// Returns the code: the only time the API sends it.
export async function createGiftCard(input: GiftCardInput): Promise<string> {
  const data = await postGraphql<{ createGiftCard: { code: string } }>(
    "create gift card",
    CREATE_GIFT_CARD_MUTATION,
    { input },
  );
  return data.createGiftCard.code;
}

export async function setGiftCardActive(id: string, isActive: boolean): Promise<void> {
  await postGraphql("set gift card active", SET_GIFT_CARD_ACTIVE_MUTATION, { id, isActive });
}
