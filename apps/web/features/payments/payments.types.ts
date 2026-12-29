export type PaymentMethod = "COD" | "COUNTER" | "DEMO";

// unpaid: cash on delivery, not delivered yet. waiting: for a payment at a gateway. expired: not paid in time.
export type PaymentStatus = "unpaid" | "waiting" | "paid" | "expired";

/** One try to pay at a gateway. */
export type StartedPayment = {
  method: PaymentMethod;
  gatewayRef: string;
  amountPaise: number;
  publicKey: string | null;
};

export type PayState = { error: string | null };
