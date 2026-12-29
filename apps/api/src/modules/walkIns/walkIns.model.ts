import { model, Schema } from "mongoose";
import { cartItemSchema } from "#modules/cart/cart.model";
import { WALK_IN_STATUSES } from "./walkIns.constants.ts";

// A customer in a physical store, served by its staff.
const walkInSchema = new Schema(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    status: { type: String, enum: WALK_IN_STATUSES, required: true, default: "open" },
    // Their cart. Kept here instead of in `carts`, so it ends when the walk-in ends.
    items: { type: [cartItemSchema], default: [] },
    couponCodes: { type: [String], default: [] },
    giftCardIds: { type: [{ type: Schema.Types.ObjectId, ref: "GiftCard" }], default: [] },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
  },
  { timestamps: true },
);

// The open walk-ins of one store, in the order they came in.
walkInSchema.index({ storeId: 1, status: 1, createdAt: 1 });

export const WalkInModel = model("WalkIn", walkInSchema);
