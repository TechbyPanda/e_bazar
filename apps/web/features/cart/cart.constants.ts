// Same cap as the API (cart.constants.ts there): the + button stops at it.
export const MAX_QUANTITY_PER_ITEM = 10;

export const CART_LABELS = {
  title: "Your cart",
  empty: "Your cart is empty.",
  browse: "Browse products",
  checkout: "Proceed to checkout",
  remove: "Remove",
  removing: "Removing…",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
  addToCart: "Add to cart",
  adding: "Adding…",
  added: "Added to cart.",
  viewCart: "View cart",
  outOfStock: "Out of stock",
} as const;
