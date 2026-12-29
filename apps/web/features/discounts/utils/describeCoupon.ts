import { COUPON_LABELS as LABELS } from "@/features/discounts/discounts.constants";
import type { Coupon } from "@/features/discounts/discounts.types";
import { getLastMoment } from "@/features/discounts/utils/indianDay";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { formatDate } from "@/lib/formatDate";

/** "20%, at most ₹500.00" or "₹100.00". */
export function describeDiscount({
  percent,
  amountPaise,
  maxDiscountPaise,
}: Pick<Coupon, "percent" | "amountPaise" | "maxDiscountPaise">): string {
  if (percent === null) return formatPrice(amountPaise ?? 0);
  return maxDiscountPaise === null
    ? `${percent}%`
    : `${percent}%, at most ${formatPrice(maxDiscountPaise)}`;
}

/** "Always", "From 1 Dec 2026", "Until 31 Dec 2026" or both days. */
export function describePeriod({ startsAt, endsAt }: Pick<Coupon, "startsAt" | "endsAt">): string {
  const first = startsAt && formatDate(startsAt);
  const last = endsAt && formatDate(getLastMoment(endsAt));
  if (first && last) return `${first} to ${last}`;
  if (first) return `From ${first}`;
  return last ? `Until ${last}` : "Always";
}

export function describeStatus(coupon: Coupon, now: Date): string {
  if (!coupon.isActive) return LABELS.off;
  if (coupon.endsAt && Date.parse(coupon.endsAt) <= now.getTime()) return LABELS.ended;
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return LABELS.usedUp;
  return LABELS.on;
}
