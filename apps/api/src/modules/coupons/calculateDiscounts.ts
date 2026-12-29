import { MAX_DISCOUNT_PERCENT } from "./coupons.constants.ts";
import type { Coupon } from "./coupons.repository.ts";

export type Discount = { code: string; amountPaise: number };

type PricedCoupon = Pick<Coupon, "code" | "kind" | "percent" | "amountPaise" | "maxDiscountPaise">;

// Main first, then extra percentages, then extra rupee amounts.
function getStep({ kind, percent }: PricedCoupon) {
  if (kind === "MAIN") return 0;
  return percent === null ? 2 : 1;
}

// What one coupon would take off a price, without the limit for all of them.
function getWantedPaise(
  { percent, amountPaise, maxDiscountPaise }: PricedCoupon,
  pricePaise: number,
): number {
  if (percent === null) return amountPaise ?? 0;
  return Math.min(Math.floor((pricePaise * percent) / 100), maxDiscountPaise ?? Infinity);
}

/**
 * What each coupon takes off, in the order they are applied. That order is fixed, so typing the same coupons in
 * another order gives the same total. Each one counts from what the ones before it left.
 */
export function calculateDiscounts(subtotalPaise: number, coupons: PricedCoupon[]): Discount[] {
  const ordered = [...coupons].sort(
    (a, b) => getStep(a) - getStep(b) || a.code.localeCompare(b.code),
  );
  // All coupons together can't take more than this. Always rounded down to whole paise.
  const limitPaise = Math.floor((subtotalPaise * MAX_DISCOUNT_PERCENT) / 100);

  const discounts: Discount[] = [];
  let savedPaise = 0;
  for (const coupon of ordered) {
    const wantedPaise = getWantedPaise(coupon, subtotalPaise - savedPaise);
    const amountPaise = Math.min(wantedPaise, limitPaise - savedPaise);
    savedPaise += amountPaise;
    discounts.push({ code: coupon.code, amountPaise });
  }
  return discounts;
}
