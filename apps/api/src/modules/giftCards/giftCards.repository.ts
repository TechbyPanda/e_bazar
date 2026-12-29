import type { Types } from "mongoose";
import { GiftCardEntryModel, GiftCardModel, type GiftCardFields } from "./giftCards.model.ts";

// The code's hash stays in here.
export type GiftCard = {
  id: string;
  last4: string;
  amountPaise: number;
  balancePaise: number;
  /** null: works for anyone who has the code. */
  userId: string | null;
  expiresAt: Date | null;
  isActive: boolean;
};

export type NewGiftCard = {
  codeHash: string;
  last4: string;
  amountPaise: number;
  userId: string | null;
  expiresAt: Date | null;
};

type GiftCardDocument = Omit<GiftCardFields, "createdAt" | "updatedAt"> & { _id: Types.ObjectId };

function toGiftCard(doc: GiftCardDocument): GiftCard {
  return {
    id: doc._id.toString(),
    last4: doc.last4,
    amountPaise: doc.amountPaise,
    balancePaise: doc.balancePaise,
    userId: doc.userId?.toString() ?? null,
    expiresAt: doc.expiresAt ?? null,
    isActive: doc.isActive,
  };
}

// LATER: pages, once there are hundreds.
export async function listGiftCards(): Promise<GiftCard[]> {
  return (await GiftCardModel.find().sort({ createdAt: -1, _id: -1 }).lean()).map(toGiftCard);
}

export async function findGiftCardByHash(codeHash: string): Promise<GiftCard | null> {
  const doc = await GiftCardModel.findOne({ codeHash }).lean();
  return doc ? toGiftCard(doc) : null;
}

export async function findGiftCardsByIds(ids: string[]): Promise<GiftCard[]> {
  return (await GiftCardModel.find({ _id: { $in: ids } }).lean()).map(toGiftCard);
}

export async function createGiftCard(card: NewGiftCard): Promise<GiftCard> {
  const doc = await GiftCardModel.create({ ...card, balancePaise: card.amountPaise });
  return toGiftCard(doc.toObject());
}

export async function setGiftCardActive(id: string, isActive: boolean): Promise<GiftCard | null> {
  const doc = await GiftCardModel.findByIdAndUpdate(
    id,
    { $set: { isActive } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toGiftCard(doc) : null;
}

// Atomic: takes the money only if all of it is there. false = it isn't, or the card was turned off (nothing changed).
export async function spendGiftCard(
  id: string,
  amountPaise: number,
  orderId: string,
): Promise<boolean> {
  const doc = await GiftCardModel.findOneAndUpdate(
    { _id: id, isActive: true, balancePaise: { $gte: amountPaise } },
    { $inc: { balancePaise: -amountPaise } },
    { returnDocument: "after" },
  ).lean();
  if (!doc) return false;
  await GiftCardEntryModel.create({
    giftCardId: id,
    orderId,
    changePaise: -amountPaise,
    balanceAfterPaise: doc.balancePaise,
  });
  return true;
}

export async function returnToGiftCard(
  id: string,
  amountPaise: number,
  orderId: string,
): Promise<void> {
  const doc = await GiftCardModel.findByIdAndUpdate(
    id,
    { $inc: { balancePaise: amountPaise } },
    { returnDocument: "after" },
  ).lean();
  if (!doc) return;
  await GiftCardEntryModel.create({
    giftCardId: id,
    orderId,
    changePaise: amountPaise,
    balanceAfterPaise: doc.balancePaise,
  });
}
