import type { Types } from "mongoose";
import type { GatewayMethod } from "./payments.constants.ts";
import { PaymentModel, type PaymentFields } from "./payments.model.ts";

export type Payment = {
  id: string;
  orderId: string;
  gateway: GatewayMethod;
  gatewayRef: string;
  amountPaise: number;
  status: PaymentFields["status"];
};

// A failed payment too: some gateways let the buyer try the same one again.
const UNFINISHED = { $in: ["started" as const, "failed" as const] };

function toPayment(
  doc: Omit<PaymentFields, "createdAt" | "updatedAt"> & { _id: Types.ObjectId },
): Payment {
  return {
    id: doc._id.toString(),
    orderId: doc.orderId.toString(),
    gateway: doc.gateway,
    gatewayRef: doc.gatewayRef,
    amountPaise: doc.amountPaise,
    status: doc.status,
  };
}

export async function createPayment(payment: Omit<Payment, "id" | "status">): Promise<Payment> {
  const doc = await PaymentModel.create({ ...payment, checkedAt: new Date() });
  return toPayment(doc.toObject());
}

export async function findPaymentByRef(
  gateway: GatewayMethod,
  gatewayRef: string,
): Promise<Payment | null> {
  const doc = await PaymentModel.findOne({ gateway, gatewayRef }).lean();
  return doc ? toPayment(doc) : null;
}

/** The newest payment of an order that the buyer can still finish. */
export async function findStartedPayment(orderId: string): Promise<Payment | null> {
  const doc = await PaymentModel.findOne({ orderId, status: "started" }).sort({ _id: -1 }).lean();
  return doc ? toPayment(doc) : null;
}

export async function listUnfinishedPayments(orderId: string): Promise<Payment[]> {
  return (await PaymentModel.find({ orderId, status: UNFINISHED }).lean()).map(toPayment);
}

/** Unfinished, started after `since`, and not asked about since `checkedBefore`. */
export async function listPaymentsToCheck(since: Date, checkedBefore: Date): Promise<Payment[]> {
  const docs = await PaymentModel.find({
    status: UNFINISHED,
    checkedAt: { $lt: checkedBefore },
    createdAt: { $gte: since },
  }).lean();
  return docs.map(toPayment);
}

export async function listRefundsDue(): Promise<Payment[]> {
  return (await PaymentModel.find({ status: "refund_due" }).lean()).map(toPayment);
}

export async function markChecked(id: string): Promise<void> {
  await PaymentModel.updateOne({ _id: id }, { $set: { checkedAt: new Date() } });
}

export async function markFailed(id: string): Promise<void> {
  await PaymentModel.updateOne({ _id: id, status: "started" }, { $set: { status: "failed" } });
}

// Atomic: only the first of several "it's paid" messages gets true.
export async function markPaid(id: string): Promise<boolean> {
  const result = await PaymentModel.updateOne(
    { _id: id, status: UNFINISHED },
    { $set: { status: "paid" } },
  );
  return result.modifiedCount === 1;
}

export async function markRefundDue(id: string): Promise<void> {
  await PaymentModel.updateOne({ _id: id, status: "paid" }, { $set: { status: "refund_due" } });
}

export async function markRefunded(id: string): Promise<void> {
  await PaymentModel.updateOne({ _id: id, status: "refund_due" }, { $set: { status: "refunded" } });
}
