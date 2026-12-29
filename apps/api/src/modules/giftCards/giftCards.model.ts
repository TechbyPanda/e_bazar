import { model, Schema, type InferSchemaType } from "mongoose";

const giftCardSchema = new Schema(
  {
    codeHash: { type: String, required: true, unique: true },
    // To recognise a card: the full code can't be shown again.
    last4: { type: String, required: true },
    amountPaise: { type: Number, required: true },
    balancePaise: { type: Number, required: true, min: 0 },
    // Missing: works for anyone who has the code.
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    // Missing: never expires.
    expiresAt: { type: Date },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

export type GiftCardFields = InferSchemaType<typeof giftCardSchema>;

export const GiftCardModel = model("GiftCard", giftCardSchema);

// Every time money leaves a card or comes back. Only added to, never changed, so a balance can always be explained.
const giftCardEntrySchema = new Schema(
  {
    giftCardId: { type: Schema.Types.ObjectId, ref: "GiftCard", required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    // Negative: money spent. Positive: money back from an order that was never paid.
    changePaise: { type: Number, required: true },
    balanceAfterPaise: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const GiftCardEntryModel = model("GiftCardEntry", giftCardEntrySchema);
