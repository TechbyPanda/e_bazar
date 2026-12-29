import { formatPaise } from "#constants/money";
import { GATEWAY_METHODS } from "#modules/payments/payments.constants";

// COD: cash on delivery. COUNTER: paid in the store. The others are gateways.
export const PAYMENT_METHODS = ["COD", "COUNTER", ...GATEWAY_METHODS] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
// unpaid: cash on delivery that isn't delivered yet. waiting: the buyer still has to pay at a gateway. expired: they
// didn't in time, so stock and discounts went back.
export type PaymentStatus = "unpaid" | "waiting" | "paid" | "expired";
// Orders at a gateway keep this in the database; for cash it follows from the rest of the order.
export const GATEWAY_PAYMENT_STATUSES = ["waiting", "paid", "expired"] as const;
// Where an order was placed: by the shopper on the website, or by a store's staff.
export const ORDER_CHANNELS = ["ONLINE", "STORE"] as const;
export type OrderChannel = (typeof ORDER_CHANNELS)[number];
// In this order, one step at a time and never back. LATER: cancelled.
export const ORDER_STATUSES = ["placed", "shipped", "delivered"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// The email with the invoice, for online orders only: a walk-in gives no address.
export const INVOICE_EMAIL_STATES = ["pending", "sent"] as const;

export const NAME_MAX_LENGTH = 80;
export const ADDRESS_MAX_LENGTH = 300;
// Indian mobile number, digits only.
export const PHONE_PATTERN = /^\d{10}$/;

export const PRODUCT_GONE_MESSAGE =
  "Something in your cart is no longer sold, so we removed it. Check your order and try again.";
export const ORDER_NOT_FOUND_MESSAGE = "Order not found";

// Shown to the admin, e.g. when the order was already moved in another tab.
export function wrongStepMessage(status: OrderStatus) {
  return `This order is ${status}, so it can't take this step. Reload the page to see it as it is now.`;
}

// A coupon ran out, a gift card was used elsewhere or a price changed after the shopper opened the page.
export function priceChangedMessage(payablePaise: number) {
  return `The amount to pay is now ${formatPaise(payablePaise)}. Check your order and try again.`;
}
