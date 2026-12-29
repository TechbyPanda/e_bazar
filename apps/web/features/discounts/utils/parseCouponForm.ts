import { parsePrice } from "@/features/admin/utils/parseProductForm";
import { COUPON_FORM_ERRORS, MAX_DISCOUNT_PERCENT } from "@/features/discounts/discounts.constants";
import type {
  CouponFieldErrors,
  CouponFormValues,
  CouponInput,
} from "@/features/discounts/discounts.types";
import { getDayEnd, getDayStart } from "@/features/discounts/utils/indianDay";

const CODE = /^[A-Z0-9]{3,12}$/;
const WHOLE_NUMBER = /^\d{1,7}$/;
const MAX_USES = 1_000_000;

function parseWholeNumber(text: string, max: number): number | null {
  const number = Number(text);
  return WHOLE_NUMBER.test(text) && number >= 1 && number <= max ? number : null;
}

type ParsedCoupon =
  { input: CouponInput; fieldErrors: null } | { input: null; fieldErrors: CouponFieldErrors };

/** Checks what was typed, one message per field. The API checks again; this is for the person's sake. */
export function parseCouponForm(values: CouponFormValues): ParsedCoupon {
  const isPercent = values.type === "percent";
  const code = values.code.trim().toUpperCase();
  const value = values.value.trim();
  const maxDiscount = isPercent ? values.maxDiscount.trim() : "";
  const minOrder = values.minOrder.trim();
  const maxUsesText = values.maxUses.trim();

  const percent = isPercent ? parseWholeNumber(value, MAX_DISCOUNT_PERCENT) : null;
  const amountPaise = isPercent ? null : parsePrice(value);
  const maxDiscountPaise = maxDiscount ? parsePrice(maxDiscount) : null;
  const minOrderPaise = minOrder ? parsePrice(minOrder) : 0;
  const maxUses = maxUsesText ? parseWholeNumber(maxUsesText, MAX_USES) : null;

  const fieldErrors: CouponFieldErrors = {};
  if (!CODE.test(code)) fieldErrors.code = COUPON_FORM_ERRORS.code;
  if (isPercent && percent === null) fieldErrors.value = COUPON_FORM_ERRORS.percent;
  if (!isPercent && amountPaise === null) fieldErrors.value = COUPON_FORM_ERRORS.rupees;
  if (maxDiscount && maxDiscountPaise === null) fieldErrors.maxDiscount = COUPON_FORM_ERRORS.rupees;
  if (minOrderPaise === null) fieldErrors.minOrder = COUPON_FORM_ERRORS.rupees;
  if (maxUsesText && maxUses === null) fieldErrors.maxUses = COUPON_FORM_ERRORS.maxUses;
  // Both are written year first, so comparing the text compares the days.
  if (values.startsOn && values.endsOn && values.endsOn < values.startsOn) {
    fieldErrors.endsOn = COUPON_FORM_ERRORS.endsOn;
  }

  if (minOrderPaise === null || Object.keys(fieldErrors).length > 0) {
    return { input: null, fieldErrors };
  }
  return {
    input: {
      code,
      kind: values.kind === "MAIN" ? "MAIN" : "EXTRA",
      percent,
      amountPaise,
      maxDiscountPaise,
      minOrderPaise,
      startsAt: values.startsOn ? getDayStart(values.startsOn) : null,
      endsAt: values.endsOn ? getDayEnd(values.endsOn) : null,
      maxUses,
    },
    fieldErrors: null,
  };
}
