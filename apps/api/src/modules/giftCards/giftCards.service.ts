import { GiftCardInvalidError, NotFoundError, ValidationError } from "#errors/AppError";
import * as usersRepository from "#modules/users/users.repository";
import { createGiftCardCode, formatGiftCardCode, hashGiftCardCode } from "./giftCardCode.ts";
import {
  GIFT_CARD_CHANGED_MESSAGE,
  GIFT_CARD_EMPTY_MESSAGE,
  GIFT_CARD_EXPIRED_MESSAGE,
  GIFT_CARD_NOT_FOUND_MESSAGE,
  GIFT_CARD_NOT_NEEDED_MESSAGE,
  GIFT_CARD_OTHER_CUSTOMER_MESSAGE,
  GIFT_CARD_UNKNOWN_MESSAGE,
  MAX_GIFT_CARDS_PER_ORDER,
  NO_SUCH_CUSTOMER_MESSAGE,
  TOO_MANY_GIFT_CARDS_MESSAGE,
} from "./giftCards.constants.ts";
import type { GiftCard } from "./giftCards.repository.ts";
import * as giftCardsRepository from "./giftCards.repository.ts";
import type { GiftCardInput } from "./giftCards.validator.ts";

export type CartGiftCard = {
  id: string;
  last4: string;
  /** What it pays of this order. */
  amountPaise: number;
  /** Why it pays nothing right now; null when it works. */
  problem: string | null;
};

export type PricedGiftCards = { giftCards: CartGiftCard[]; giftCardPaise: number };

// buyerId: the signed-in shopper; null in a store, where nobody knows whose account it would be.
function findProblem(card: GiftCard | undefined | null, buyerId: string | null): string | null {
  // The same answer for "never existed" and "turned off", so guessing codes tells nobody anything.
  if (!card?.isActive) return GIFT_CARD_UNKNOWN_MESSAGE;
  if (card.userId && card.userId !== buyerId) return GIFT_CARD_OTHER_CUSTOMER_MESSAGE;
  if (card.expiresAt && new Date() >= card.expiresAt) return GIFT_CARD_EXPIRED_MESSAGE;
  return card.balancePaise === 0 ? GIFT_CARD_EMPTY_MESSAGE : null;
}

// What each card pays of the total, in the order they were added. Changes nothing yet: the money is taken when ordering.
export async function priceGiftCards(
  ids: string[],
  buyerId: string | null,
  totalPaise: number,
): Promise<PricedGiftCards> {
  if (ids.length === 0) return { giftCards: [], giftCardPaise: 0 };
  const cards = await giftCardsRepository.findGiftCardsByIds(ids);
  const giftCards: CartGiftCard[] = [];
  let leftPaise = totalPaise;
  for (const id of ids) {
    const card = cards.find((candidate) => candidate.id === id);
    if (!card) continue;
    const problem =
      findProblem(card, buyerId) ?? (leftPaise === 0 ? GIFT_CARD_NOT_NEEDED_MESSAGE : null);
    const amountPaise = problem ? 0 : Math.min(card.balancePaise, leftPaise);
    leftPaise -= amountPaise;
    giftCards.push({ id, last4: card.last4, amountPaise, problem });
  }
  return { giftCards, giftCardPaise: totalPaise - leftPaise };
}

// The cart's cards with this one added, or an error that says why it can't be.
export async function addGiftCardId(
  ids: string[],
  code: string,
  buyerId: string | null,
): Promise<string[]> {
  const card = await giftCardsRepository.findGiftCardByHash(hashGiftCardCode(code));
  const problem = findProblem(card, buyerId);
  if (!card || problem) throw new GiftCardInvalidError(problem ?? GIFT_CARD_UNKNOWN_MESSAGE);
  if (ids.includes(card.id)) return ids;
  if (ids.length >= MAX_GIFT_CARDS_PER_ORDER) {
    throw new GiftCardInvalidError(TOO_MANY_GIFT_CARDS_MESSAGE);
  }
  return [...ids, card.id];
}

// Only inside the order's transaction: when a later step fails, the money goes back.
export async function spendGiftCards(giftCards: CartGiftCard[], orderId: string): Promise<void> {
  for (const { id, amountPaise } of giftCards) {
    if (amountPaise === 0) continue;
    const spent = await giftCardsRepository.spendGiftCard(id, amountPaise, orderId);
    if (!spent) throw new GiftCardInvalidError(GIFT_CARD_CHANGED_MESSAGE);
  }
}

// Only inside a transaction, like spendGiftCards. Also for a card that has expired or was turned off meanwhile: it is
// still the owner's money.
export async function giveMoneyBack(
  giftCards: { id: string; amountPaise: number }[],
  orderId: string,
): Promise<void> {
  for (const { id, amountPaise } of giftCards) {
    await giftCardsRepository.returnToGiftCard(id, amountPaise, orderId);
  }
}

// The functions below are for the admin only; the resolvers check that.

export type AdminGiftCard = Omit<GiftCard, "userId"> & {
  /** null: works for anyone who has the code. */
  customerEmail: string | null;
};

function toAdminGiftCard({ userId, ...card }: GiftCard, emailsById: Map<string, string>) {
  return { ...card, customerEmail: userId && (emailsById.get(userId) ?? null) };
}

export async function listGiftCards(): Promise<AdminGiftCard[]> {
  const cards = await giftCardsRepository.listGiftCards();
  const emailsById = await usersRepository.findEmailsByIds(
    cards.flatMap(({ userId }) => userId ?? []),
  );
  return cards.map((card) => toAdminGiftCard(card, emailsById));
}

// The only moment the code is known: afterwards there is just its hash.
export async function createGiftCard({
  amountPaise,
  customerEmail,
  expiresAt,
}: GiftCardInput): Promise<{ giftCard: AdminGiftCard; code: string }> {
  const userId = customerEmail && (await usersRepository.findCustomerIdByEmail(customerEmail));
  if (customerEmail && !userId) throw new ValidationError(NO_SUCH_CUSTOMER_MESSAGE);

  const code = createGiftCardCode();
  const { userId: _userId, ...giftCard } = await giftCardsRepository.createGiftCard({
    codeHash: hashGiftCardCode(code),
    last4: code.slice(-4),
    amountPaise,
    userId,
    expiresAt,
  });
  return { giftCard: { ...giftCard, customerEmail }, code: formatGiftCardCode(code) };
}

export async function setGiftCardActive(id: string, isActive: boolean): Promise<AdminGiftCard> {
  const card = await giftCardsRepository.setGiftCardActive(id, isActive);
  if (!card) throw new NotFoundError(GIFT_CARD_NOT_FOUND_MESSAGE);
  return toAdminGiftCard(
    card,
    await usersRepository.findEmailsByIds(card.userId ? [card.userId] : []),
  );
}
