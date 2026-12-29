import { MAX_DISCOUNT_PERCENT } from "./coupons.constants.ts";
import type { Coupon } from "./coupons.repository.ts";

export type Discount = { code: string; amountPaise: number };

type PricedCoupon = Pick<Coupon, "code" | "kind" | "percent" | "amountPaise" | "maxDiscountPaise">;

// Main first, then extra percentages, then extra rupee amounts.
function getStep({ kind, percent }: PricedCoupon) {
  if (kind === "MAIN") return 0;
  return percent === null ? 2 : 1;
}

/**
 * What each coupon takes off, in the order they are applied. That order is fixed, so typing the same coupons in
 * another order gives the same total. Each one counts from what the ones before it left.
 */
export function calculateDiscounts(subtotalPaise: number, coupons: PricedCoupon[]): Discount[] {
  const ordered = [...coupons].sort(
    (a, b) => getStep(a) - getStep(b) || a.code.localeCompare(b.code),
  );
  let savedPaise = 0;
  // Always rounded down to whole paise.
  const limitPaise = Math.floor((subtotalPaise * MAX_DISCOUNT_PERCENT) / 100);

  return ordered.map(({ code, percent, amountPaise, maxDiscountPaise }) => {
    const wantedPaise =
      percent === null
        ? (amountPaise ?? 0)
        : Math.min(
            Math.floor(((subtotalPaise - savedPaise) * percent) / 100),
            maxDiscountPaise ?? Infinity,
          );
    const takenPaise = Math.min(wantedPaise, limitPaise - savedPaise);
    savedPaise += takenPaise;
    return { code, amountPaise: takenPaise };
  });
}
