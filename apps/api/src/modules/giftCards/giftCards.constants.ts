export const MAX_GIFT_CARDS_PER_ORDER = 3;
export const MIN_GIFT_CARD_PAISE = 100;
export const MAX_GIFT_CARD_PAISE = 10_00_000;

export const GIFT_CARD_CODE_LENGTH = 16;
// Without 0, O, 1, I and L, which look alike when someone copies a code by hand.
export const GIFT_CARD_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const GIFT_CARD_NOT_FOUND_MESSAGE = "Gift card not found";
export const GIFT_CARD_UNKNOWN_MESSAGE = "This gift card code doesn't work";
export const GIFT_CARD_OTHER_CUSTOMER_MESSAGE =
  "This gift card only works in the account of the customer it was made for";
export const GIFT_CARD_EXPIRED_MESSAGE = "This gift card has expired";
export const GIFT_CARD_EMPTY_MESSAGE = "This gift card has no money left";
export const GIFT_CARD_NOT_NEEDED_MESSAGE = "The rest is already paid, so this card stays as it is";
export const GIFT_CARD_CHANGED_MESSAGE =
  "The money on your gift card has changed. Check your order and try again.";
export const TOO_MANY_GIFT_CARDS_MESSAGE = `You can use at most ${MAX_GIFT_CARDS_PER_ORDER} gift cards on one order`;
export const NO_SUCH_CUSTOMER_MESSAGE = "No customer has this email";
export const GIFT_CARD_PAST_END_MESSAGE = "The last day must be in the future";
