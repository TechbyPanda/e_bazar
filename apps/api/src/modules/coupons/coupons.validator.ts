import { z } from "zod";
import { idSchema, optionalDateSchema, wholeNumber } from "#validation/rules";
import {
  COUPON_CODE_MESSAGE,
  COUPON_CODE_PATTERN,
  COUPON_KINDS,
  MAX_COUPON_AMOUNT_PAISE,
  MAX_COUPON_USES,
  MAX_DISCOUNT_PERCENT,
} from "./coupons.constants.ts";

const codeSchema = z.string().trim().toUpperCase();

function optional(schema: z.ZodNumber) {
  return schema.nullish().transform((value) => value ?? null);
}

export const createCouponArgsSchema = z.strictObject({
  input: z
    .strictObject({
      code: codeSchema.regex(COUPON_CODE_PATTERN, { error: COUPON_CODE_MESSAGE }),
      kind: z.enum(COUPON_KINDS),
      percent: optional(wholeNumber(1, MAX_DISCOUNT_PERCENT)),
      amountPaise: optional(wholeNumber(1, MAX_COUPON_AMOUNT_PAISE)),
      maxDiscountPaise: optional(wholeNumber(1, MAX_COUPON_AMOUNT_PAISE)),
      minOrderPaise: optional(wholeNumber(0, MAX_COUPON_AMOUNT_PAISE)).transform(
        (value) => value ?? 0,
      ),
      startsAt: optionalDateSchema,
      endsAt: optionalDateSchema,
      maxUses: optional(wholeNumber(1, MAX_COUPON_USES)),
    })
    .refine((coupon) => (coupon.percent === null) !== (coupon.amountPaise === null), {
      path: ["percent"],
      error: "set either percent or amountPaise",
    })
    .refine((coupon) => coupon.maxDiscountPaise === null || coupon.percent !== null, {
      path: ["maxDiscountPaise"],
      error: "only works with percent",
    })
    .refine((coupon) => !coupon.startsAt || !coupon.endsAt || coupon.startsAt < coupon.endsAt, {
      path: ["endsAt"],
      error: "must be after the start",
    }),
});

export const setCouponActiveArgsSchema = z.strictObject({
  id: idSchema,
  isActive: z.boolean(),
});

export const applyCouponArgsSchema = z.strictObject({
  code: codeSchema,
  replaceMain: z.boolean().default(false),
});

export const removeCouponArgsSchema = z.strictObject({ code: codeSchema });
