import { PAYMENT_LABELS, PAYMENT_METHOD_TEXTS } from "@/features/payments/payments.constants";
import type { PaymentMethod, PaymentStatus } from "@/features/payments/payments.types";

type PaidOrder = {
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  payablePaise: number;
};

/** How an order is or was paid, in a few words. */
export function describePayment({ paymentMethod, paymentStatus, payablePaise }: PaidOrder): string {
  if (paymentStatus === "waiting") return PAYMENT_LABELS.waiting;
  if (paymentStatus === "expired") return PAYMENT_LABELS.notPaid;
  if (payablePaise === 0) return PAYMENT_LABELS.giftCard;
  const texts = PAYMENT_METHOD_TEXTS[paymentMethod];
  return paymentStatus === "paid" ? texts.paid : texts.name;
}
