import { z } from "zod";
import { productIdSchema } from "#modules/products/products.validator";
import {
  COUPON_CODE_MESSAGE,
  COUPON_CODE_PATTERN,
  COUPON_KINDS,
  MAX_COUPON_AMOUNT_PAISE,
  MAX_COUPON_USES,
  MAX_DISCOUNT_PERCENT,
} from "./coupons.constants.ts";

const codeSchema = z.string().trim().toUpperCase();

export function wholeNumber(min: number, max: number) {
  const error = `must be a whole number from ${min} to ${max}`;
  return z.number({ error }).int({ error }).min(min, { error }).max(max, { error });
}

export const dateSchema = z.iso
  .datetime({ offset: true, error: "must be a date and time, e.g. 2026-12-31T00:00:00+05:30" })
  .transform((text) => new Date(text))
  .nullish()
  .transform((date) => date ?? null);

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
      startsAt: dateSchema,
      endsAt: dateSchema,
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
  id: productIdSchema,
  isActive: z.boolean(),
});

export const applyCouponArgsSchema = z.strictObject({
  code: codeSchema,
  replaceMain: z.boolean().default(false),
});

export const removeCouponArgsSchema = z.strictObject({ code: codeSchema });
