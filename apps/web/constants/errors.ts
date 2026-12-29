export const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

// Errors the API sends on purpose, with a message written for people; anything else gets the generic one.
export const SHOWN_ERROR_CODES = [
  "OUT_OF_STOCK",
  "NOT_FOUND",
  "VALIDATION_ERROR",
  "EMPTY_CART",
  "WALK_IN_REQUIRED",
  "COUPON_INVALID",
  "COUPON_NOT_COMBINABLE",
  "GIFT_CARD_INVALID",
  "PRICE_CHANGED",
  "PAYMENT_GATEWAY_ERROR",
  "UNAUTHENTICATED",
  "INVALID_CREDENTIALS",
  "ACCOUNT_DISABLED",
  "EMAIL_TAKEN",
] as const;
