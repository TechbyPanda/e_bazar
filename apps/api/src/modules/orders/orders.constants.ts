// LATER: online payment; cash on delivery is the only method for now.
export const PAYMENT_METHODS = ["COD"] as const;
// LATER: shipped, delivered, cancelled.
export const ORDER_STATUSES = ["placed"] as const;

export const NAME_MAX_LENGTH = 80;
export const ADDRESS_MAX_LENGTH = 300;
// Indian mobile number, digits only.
export const PHONE_PATTERN = /^\d{10}$/;

export const EMPTY_CART_MESSAGE = "Your cart is empty";
export const PRODUCT_GONE_MESSAGE =
  "Something in your cart is no longer sold, so we removed it. Check your order and try again.";
