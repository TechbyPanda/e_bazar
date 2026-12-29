import { Types, type PipelineStage } from "mongoose";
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
  | { $set: { items?: []; couponCodes?: string[]; giftCardIds?: string[] } }
  | PipelineStage.Set[]
  | { $pull: { items: { productId: { $in: string[] } } } };

async function updateCart(owner: CartOwner, update: CartUpdate): Promise<void> {
  if (owner.type === "user") {
    // upsert: creates the cart on first use.
    await CartModel.updateOne({ userId: owner.id }, update, { upsert: true, updatePipeline: true });
    return;
  }
  // The walk-in may have ended a moment ago, in another tab or on another till.
  const result = await WalkInModel.updateOne({ _id: owner.id, status: "open" }, update, {
    updatePipeline: true,
  });
  if (result.matchedCount === 0) throw new WalkInRequiredError(WALK_IN_REQUIRED_MESSAGE);
}

/**
 * Sets the quantity of one product, as the last line. The database itself puts the line beside the other ones (an update
 * written as a pipeline can read the document), so a product added at the same moment isn't lost.
 */
export async function saveCartLine(owner: CartOwner, line: CartLine): Promise<void> {
  // Mongoose doesn't turn text into ids inside a pipeline.
  const productId = new Types.ObjectId(line.productId);
  const otherLines = {
    // $ifNull: a new cart has no items yet.
    $filter: { input: { $ifNull: ["$items", []] }, cond: { $ne: ["$$this.productId", productId] } },
  };
  const newLine = { productId, quantity: line.quantity };
  await updateCart(owner, [{ $set: { items: { $concatArrays: [otherLines, [newLine]] } } }]);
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
