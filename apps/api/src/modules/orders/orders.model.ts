import { model, Schema, type InferSchemaType } from "mongoose";
import {
  GATEWAY_PAYMENT_STATUSES,
  INVOICE_EMAIL_STATES,
  ORDER_CHANNELS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
} from "./orders.constants.ts";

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

// Copied too: the coupon may change or go later.
const orderDiscountSchema = new Schema(
  {
    code: { type: String, required: true },
    amountPaise: { type: Number, required: true },
  },
  { _id: false },
);

// What gift cards paid. The end of the code is copied, so an order can be shown without looking the card up.
const orderGiftCardSchema = new Schema(
  {
    giftCardId: { type: Schema.Types.ObjectId, ref: "GiftCard", required: true },
    last4: { type: String, required: true },
    amountPaise: { type: Number, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    // Who placed it: the shopper, or the store's login.
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    // Missing on orders from before coupons existed, which had no discount.
    subtotalPaise: { type: Number },
    discounts: { type: [orderDiscountSchema], default: [] },
    // After discounts. This is what the sales reports add up.
    totalPaise: { type: Number, required: true },
    // Part of totalPaise that was paid with gift cards.
    giftCards: { type: [orderGiftCardSchema], default: [] },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    // Missing on a store order: the customer took the goods with them.
    address: { type: String },
    // The default is for orders from before stores existed.
    channel: { type: String, enum: ORDER_CHANNELS, required: true, default: "ONLINE" },
    // Only on store orders.
    storeId: { type: Schema.Types.ObjectId, ref: "Store" },
    walkInId: { type: Schema.Types.ObjectId, ref: "WalkIn" },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    // Missing for cash.
    paymentStatus: { type: String, enum: GATEWAY_PAYMENT_STATUSES },
    // Only while it waits for payment: then the order expires.
    payBy: { type: Date },
    status: { type: String, enum: ORDER_STATUSES, required: true },
    // Missing: no email is sent (store orders, and orders from before there were emails).
    invoiceEmail: { type: String, enum: INVOICE_EMAIL_STATES },
  },
  { timestamps: true },
);

// The admin's list, newest first: every order, or one status.
orderSchema.index({ createdAt: -1, _id: -1 });
orderSchema.index({ status: 1, createdAt: -1, _id: -1 });
// One store's orders, newest first.
orderSchema.index({ storeId: 1, createdAt: -1, _id: -1 });
// A user's orders, newest first (the My orders page).
orderSchema.index({ userId: 1, createdAt: -1 });

// The worker's search for unsent invoices. Partial: it only holds the few that are waiting.
orderSchema.index({ createdAt: 1 }, { partialFilterExpression: { invoiceEmail: "pending" } });

// The worker's search for orders that nobody paid in time.
orderSchema.index({ payBy: 1 }, { partialFilterExpression: { paymentStatus: "waiting" } });

export type OrderFields = InferSchemaType<typeof orderSchema>;

export const OrderModel = model("Order", orderSchema);
