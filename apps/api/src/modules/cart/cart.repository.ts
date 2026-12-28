import { CartModel } from "./cart.model.ts";

// One line of the stored cart.
export type CartLine = {
  productId: string;
  quantity: number;
};

// A user with no cart yet has an empty one.
export async function findCartLines(userId: string): Promise<CartLine[]> {
  const doc = await CartModel.findOne({ userId }).select("items").lean();
  if (!doc) return [];
  return doc.items.map((item) => ({
    productId: item.productId.toString(),
    quantity: item.quantity,
  }));
}

// Replaces the user's cart lines, creating the cart on first use.
export async function saveCartLines(userId: string, lines: CartLine[]): Promise<void> {
  await CartModel.updateOne({ userId }, { $set: { items: lines } }, { upsert: true });
}

export async function clearCart(userId: string): Promise<void> {
  await CartModel.updateOne({ userId }, { $set: { items: [] } });
}

// Takes out only these products, so a product added at the same moment isn't lost.
export async function removeCartLines(userId: string, productIds: string[]): Promise<void> {
  await CartModel.updateOne({ userId }, { $pull: { items: { productId: { $in: productIds } } } });
}
