// Same cap as the API (cart.constants.ts there): the + button stops at it.
export const MAX_QUANTITY_PER_ITEM = 10;

export const CART_LABELS = {
  title: "Your cart",
  empty: "Your cart is empty.",
  browse: "Browse products",
  total: "Total",
  checkout: "Proceed to checkout",
  remove: "Remove",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
  addToCart: "Add to cart",
  adding: "Adding…",
  added: "Added to cart.",
  viewCart: "View cart",
  outOfStock: "Out of stock",
} as const;

export const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

// Errors the API sends on purpose, with a message written for shoppers; anything else gets the generic one.
export const SHOWN_ERROR_CODES = [
  "OUT_OF_STOCK",
  "NOT_FOUND",
  "VALIDATION_ERROR",
  "EMPTY_CART",
  "UNAUTHENTICATED",
] as const;
