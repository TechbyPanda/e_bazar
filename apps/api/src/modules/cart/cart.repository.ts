import { WalkInRequiredError } from "#errors/AppError";
import { WALK_IN_REQUIRED_MESSAGE } from "#modules/walkIns/walkIns.constants";
import { WalkInModel } from "#modules/walkIns/walkIns.model";
import { CartModel } from "./cart.model.ts";

// One line of the stored cart.
export type CartLine = {
  productId: string;
  quantity: number;
};

// A shopper's own cart, or that of a customer in a store. walkIns.service.ts `findCartOwner` decides which.
export type CartOwner = { type: "user" | "walkIn"; id: string };

export type StoredCart = { lines: CartLine[]; couponCodes: string[]; giftCardIds: string[] };

// Someone with no cart yet has an empty one.
export async function findCart(owner: CartOwner): Promise<StoredCart> {
  const doc =
    owner.type === "user"
      ? await CartModel.findOne({ userId: owner.id }).lean()
      : await WalkInModel.findOne({ _id: owner.id, status: "open" }).lean();
  if (!doc) return { lines: [], couponCodes: [], giftCardIds: [] };
  return {
    lines: doc.items.map((item) => ({
      productId: item.productId.toString(),
      quantity: item.quantity,
    })),
    // lean() skips the model's defaults: a cart from before coupons existed has none.
    couponCodes: doc.couponCodes ?? [],
    giftCardIds: (doc.giftCardIds ?? []).map((id) => id.toString()),
  };
}

export async function findCartLines(owner: CartOwner): Promise<CartLine[]> {
  return (await findCart(owner)).lines;
}

type CartUpdate =
  | { $set: { items?: CartLine[]; couponCodes?: string[]; giftCardIds?: string[] } }
  | { $pull: { items: { productId: { $in: string[] } } } };

async function updateCart(owner: CartOwner, update: CartUpdate): Promise<void> {
  if (owner.type === "user") {
    // upsert: creates the cart on first use.
    await CartModel.updateOne({ userId: owner.id }, update, { upsert: true });
    return;
  }
  // The walk-in may have ended a moment ago, in another tab or on another till.
  const result = await WalkInModel.updateOne({ _id: owner.id, status: "open" }, update);
  if (result.matchedCount === 0) throw new WalkInRequiredError(WALK_IN_REQUIRED_MESSAGE);
}

// Replaces the cart lines.
export async function saveCartLines(owner: CartOwner, lines: CartLine[]): Promise<void> {
  await updateCart(owner, { $set: { items: lines } });
}

export async function saveCouponCodes(owner: CartOwner, couponCodes: string[]): Promise<void> {
  await updateCart(owner, { $set: { couponCodes } });
}

export async function saveGiftCardIds(owner: CartOwner, giftCardIds: string[]): Promise<void> {
  await updateCart(owner, { $set: { giftCardIds } });
}

export async function clearCart(owner: CartOwner): Promise<void> {
  await updateCart(owner, { $set: { items: [], couponCodes: [], giftCardIds: [] } });
}

// Takes out only these products, so a product added at the same moment isn't lost.
export async function removeCartLines(owner: CartOwner, productIds: string[]): Promise<void> {
  await updateCart(owner, { $pull: { items: { productId: { $in: productIds } } } });
}
