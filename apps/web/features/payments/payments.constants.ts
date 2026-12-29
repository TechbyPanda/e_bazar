import type { PaymentMethod } from "@/features/payments/payments.types";

type MethodText = {
  name: string;
  hint: string;
  /** On an order that was paid this way. */
  paid: string;
};

export const PAYMENT_METHOD_TEXTS: Record<PaymentMethod, MethodText> = {
  COD: {
    name: "Cash on delivery",
    hint: "Pay when your order arrives.",
    paid: "Paid in cash on delivery",
  },
  COUNTER: {
    name: "At the counter",
    hint: "Take the payment, then complete the sale.",
    paid: "Paid in the store",
  },
  DEMO: {
    name: "Online (demo)",
    hint: "A pretend payment page. No real money moves.",
    paid: "Paid online (demo)",
  },
};

export const PAYMENT_LABELS = {
  choose: "How do you want to pay?",
  pay: (price: string) => `Pay ${price}`,
  opening: "Opening the payment…",
  waiting: "Waiting for payment",
  waitingBadge: "Not paid yet",
  payBy: (time: string) =>
    `We're keeping your items until ${time}. If it isn't paid by then, the order is cancelled.`,
  switchToCash: { COD: "Pay on delivery instead", COUNTER: "Paid at the counter" },
  expired: "Order cancelled",
  expiredBadge: "Cancelled",
  notPaid: "Not paid in time",
  expiredHint: "It wasn't paid in time, so nothing will be delivered and nothing was charged.",
  giftCard: "Paid with gift card",
  failed:
    "The payment didn't go through, and nothing was charged. Try again or choose another way.",
  demoTitle: "Demo payment",
  demoHint: "This page stands in for a real bank or UPI page. Try what happens in each case.",
  demoFail: "Let the payment fail",
  demoLeave: "Leave without paying",
  finishing: "Please wait…",
} as const;
