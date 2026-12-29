import { formatPaise } from "#constants/money";

// MAIN: one per order. EXTRA: several, also together with a main one.
export const COUPON_KINDS = ["MAIN", "EXTRA"] as const;
export type CouponKind = (typeof COUPON_KINDS)[number];

// The shop's own limits: however many coupons are combined, an order never loses more than this.
export const MAX_DISCOUNT_PERCENT = 50;
export const MAX_EXTRA_COUPONS = 3;

// At most 12, so a coupon can't be mistaken for a gift card's code, which has 16.
export const COUPON_CODE_PATTERN = /^[A-Z0-9]{3,12}$/;
export const COUPON_CODE_MESSAGE = "must be 3 to 12 letters or digits";
export const MAX_COUPON_AMOUNT_PAISE = 1_00_00_000;
export const MAX_COUPON_USES = 1_000_000;

export const COUPON_CODE_TAKEN_MESSAGE = "A coupon with this code already exists";
export const COUPON_NOT_FOUND_MESSAGE = "Coupon not found";
export const COUPON_UNKNOWN_MESSAGE = "This coupon code doesn't work";
export const COUPON_EXPIRED_MESSAGE = "This coupon has expired";
export const COUPON_NOT_STARTED_MESSAGE = "This coupon can't be used yet";
export const COUPON_USED_UP_MESSAGE = "This coupon has been used up";
export const COUPON_ADDS_NOTHING_MESSAGE = `Discounts can take at most ${MAX_DISCOUNT_PERCENT}% off an order, so this one adds nothing`;
export const TOO_MANY_EXTRAS_MESSAGE = `You can use at most ${MAX_EXTRA_COUPONS} extra coupons on one order`;

export function orderTooSmallMessage(missingPaise: number) {
  return `Add ${formatPaise(missingPaise)} more to your cart to use this coupon`;
}

export function mainCouponTakenMessage(current: string, wanted: string) {
  return `Only one main coupon fits on an order. Use ${wanted} instead of ${current}?`;
}
