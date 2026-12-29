import { model, Schema, type InferSchemaType } from "mongoose";
import { GATEWAY_METHODS, PAYMENT_STATES } from "./payments.constants.ts";

// One document per attempt: an order can have a failed one and a paid one.
const paymentSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    gateway: { type: String, enum: GATEWAY_METHODS, required: true },
    // The gateway's own id for it.
    gatewayRef: { type: String, required: true },
    amountPaise: { type: Number, required: true },
    status: { type: String, enum: PAYMENT_STATES, required: true, default: "started" },
    // When the gateway was last asked.
    checkedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

paymentSchema.index({ gateway: 1, gatewayRef: 1 }, { unique: true });
// The worker's searches: payments to ask about, and money to give back.
paymentSchema.index({ status: 1, checkedAt: 1 });

export type PaymentFields = InferSchemaType<typeof paymentSchema>;

export const PaymentModel = model("Payment", paymentSchema);
