import { model, Schema } from "mongoose";

// Only ids and quantities: names, prices and stock are read live from the products.
export const cartItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const cartSchema = new Schema(
  {
    // One cart per user.
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
    // Checked again every time the cart is read and when it is ordered.
    couponCodes: { type: [String], default: [] },
    giftCardIds: { type: [{ type: Schema.Types.ObjectId, ref: "GiftCard" }], default: [] },
  },
  { timestamps: true },
);

export const CartModel = model("Cart", cartSchema);
