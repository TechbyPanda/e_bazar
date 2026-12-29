import {
  CouponInvalidError,
  CouponNotCombinableError,
  NotFoundError,
  ValidationError,
} from "#errors/AppError";
import { calculateDiscounts } from "./calculateDiscounts.ts";
import {
  COUPON_ADDS_NOTHING_MESSAGE,
  COUPON_CODE_TAKEN_MESSAGE,
  COUPON_EXPIRED_MESSAGE,
  COUPON_NOT_FOUND_MESSAGE,
  COUPON_NOT_STARTED_MESSAGE,
  COUPON_UNKNOWN_MESSAGE,
  COUPON_USED_UP_MESSAGE,
  mainCouponTakenMessage,
  MAX_EXTRA_COUPONS,
  orderTooSmallMessage,
  TOO_MANY_EXTRAS_MESSAGE,
} from "./coupons.constants.ts";
import type { Coupon, NewCoupon } from "./coupons.repository.ts";
import * as couponsRepository from "./coupons.repository.ts";

export type CartDiscount = {
  code: string;
  amountPaise: number;
  /** Why the coupon takes nothing off right now; null when it works. */
  problem: string | null;
};

export type PricedCoupons = { discounts: CartDiscount[]; discountPaise: number };

function findProblem(coupon: Coupon | undefined, subtotalPaise: number, now: Date): string | null {
  // The same answer for "never existed" and "turned off", so guessing codes tells nobody anything.
  if (!coupon?.isActive) return COUPON_UNKNOWN_MESSAGE;
  if (coupon.startsAt && now < coupon.startsAt) return COUPON_NOT_STARTED_MESSAGE;
  if (coupon.endsAt && now >= coupon.endsAt) return COUPON_EXPIRED_MESSAGE;
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return COUPON_USED_UP_MESSAGE;
  if (subtotalPaise < coupon.minOrderPaise) {
    return orderTooSmallMessage(coupon.minOrderPaise - subtotalPaise);
  }
  return null;
}

// What the cart's coupons take off right now. A coupon that stopped working stays in the list with its reason.
export async function priceCoupons(codes: string[], subtotalPaise: number): Promise<PricedCoupons> {
  if (codes.length === 0) return { discounts: [], discountPaise: 0 };
  const now = new Date();
  const coupons = await couponsRepository.findCouponsByCodes(codes);
  const couponsByCode = new Map(coupons.map((coupon) => [coupon.code, coupon]));
  const problems = codes.flatMap((code) => {
    const problem = findProblem(couponsByCode.get(code), subtotalPaise, now);
    return problem ? [{ code, amountPaise: 0, problem }] : [];
  });
  const withProblem = new Set(problems.map(({ code }) => code));
  const working = calculateDiscounts(
    subtotalPaise,
    coupons.filter(({ code }) => !withProblem.has(code)),
  );
  return {
    discounts: [
      ...working.map((discount) => ({
        ...discount,
        problem: discount.amountPaise === 0 ? COUPON_ADDS_NOTHING_MESSAGE : null,
      })),
      ...problems,
    ],
    discountPaise: working.reduce((sum, { amountPaise }) => sum + amountPaise, 0),
  };
}

// The cart's codes with this one added, or an error that says why it can't be.
export async function addCouponCode(
  codes: string[],
  { code, replaceMain }: { code: string; replaceMain: boolean },
  subtotalPaise: number,
): Promise<string[]> {
  if (codes.includes(code)) return codes;
  const coupons = await couponsRepository.findCouponsByCodes([...codes, code]);
  const coupon = coupons.find((candidate) => candidate.code === code);
  const problem = findProblem(coupon, subtotalPaise, new Date());
  if (!coupon || problem) throw new CouponInvalidError(problem ?? COUPON_UNKNOWN_MESSAGE);

  const applied = coupons.filter((candidate) => candidate.code !== code);
  if (coupon.kind === "MAIN") {
    const current = applied.find(({ kind }) => kind === "MAIN");
    if (current && !replaceMain) {
      throw new CouponNotCombinableError(mainCouponTakenMessage(current.code, code));
    }
    return [...codes.filter((other) => other !== current?.code), code];
  }
  if (applied.filter(({ kind }) => kind === "EXTRA").length >= MAX_EXTRA_COUPONS) {
    throw new CouponInvalidError(TOO_MANY_EXTRAS_MESSAGE);
  }
  return [...codes, code];
}

// Only inside the order's transaction: when a later step fails, the uses are given back.
export async function claimCoupons(discounts: CartDiscount[]): Promise<void> {
  for (const { code, amountPaise } of discounts) {
    // One that took nothing off isn't used up.
    if (amountPaise === 0) continue;
    const claimed = await couponsRepository.claimCouponUse(code);
    if (!claimed) throw new CouponInvalidError(COUPON_USED_UP_MESSAGE);
  }
}

// Only inside a transaction, like claimCoupons.
export async function giveCouponsBack(discounts: { code: string }[]): Promise<void> {
  for (const { code } of discounts) await couponsRepository.returnCouponUse(code);
}

// The functions below are for the admin only; the resolvers check that.

export function listCoupons(): Promise<Coupon[]> {
  return couponsRepository.listCoupons();
}

export async function createCoupon(input: NewCoupon): Promise<Coupon> {
  const coupon = await couponsRepository.createCoupon(input);
  if (!coupon) throw new ValidationError(COUPON_CODE_TAKEN_MESSAGE);
  return coupon;
}

export async function setCouponActive(id: string, isActive: boolean): Promise<Coupon> {
  const coupon = await couponsRepository.setCouponActive(id, isActive);
  if (!coupon) throw new NotFoundError(COUPON_NOT_FOUND_MESSAGE);
  return coupon;
}
