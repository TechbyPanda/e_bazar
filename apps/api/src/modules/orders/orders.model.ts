import { model, Schema, type InferSchemaType } from "mongoose";
import { ORDER_STATUSES, PAYMENT_METHODS } from "./orders.constants.ts";

// Name and price are copied at order time, so later product changes don't rewrite past orders.
const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    pricePaise: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    lineTotalPaise: { type: Number, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    totalPaise: { type: Number, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    status: { type: String, enum: ORDER_STATUSES, required: true },
  },
  { timestamps: true },
);

// The admin's list, newest first: every order, or one status.
orderSchema.index({ createdAt: -1, _id: -1 });
orderSchema.index({ status: 1, createdAt: -1, _id: -1 });
// A user's orders, newest first (the order history page, later).
orderSchema.index({ userId: 1, createdAt: -1 });

export type OrderFields = InferSchemaType<typeof orderSchema>;

export const OrderModel = model("Order", orderSchema);
