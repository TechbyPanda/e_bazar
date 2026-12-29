// Per product in one cart: stops a typo from ordering 1000. The stock check still applies below it.
export const MAX_QUANTITY_PER_ITEM = 10;

export const QUANTITY_MESSAGE = `must be a whole number between 1 and ${MAX_QUANTITY_PER_ITEM}`;
export const MAX_QUANTITY_MESSAGE = `You can have at most ${MAX_QUANTITY_PER_ITEM} of one product in your cart`;
export const EMPTY_CART_MESSAGE = "Your cart is empty";
