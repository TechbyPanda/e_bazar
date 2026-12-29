// The gateways this project knows. Which of them can be used depends on the settings (gateways/index.ts).
export const GATEWAY_METHODS = ["DEMO"] as const;
export type GatewayMethod = (typeof GATEWAY_METHODS)[number];

// started: nobody has paid yet, as far as we know. refund_due: paid, but the order no longer needed it.
export const PAYMENT_STATES = ["started", "failed", "paid", "refund_due", "refunded"] as const;

export const PAY_WITHIN_MS = 30 * 60 * 1000;

export const METHOD_UNAVAILABLE_MESSAGE = "This way to pay isn't available. Choose another one.";
export const ORDER_EXPIRED_MESSAGE =
  "This order wasn't paid in time, so it was cancelled. Nothing was charged. Please order again.";
export const BAD_SIGNATURE_MESSAGE = "Invalid signature";
export const NO_DEMO_PAYMENT_MESSAGE = "There is no demo payment to finish";

export function gatewayDownMessage(name: string) {
  return `We couldn't reach ${name}. Try again, or choose another way to pay.`;
}
