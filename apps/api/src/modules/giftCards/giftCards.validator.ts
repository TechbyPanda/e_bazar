import { z } from "zod";
import { idSchema, optionalDateSchema, wholeNumber } from "#validation/rules";
import { normalizeGiftCardCode } from "./giftCardCode.ts";
import {
  GIFT_CARD_PAST_END_MESSAGE,
  MAX_GIFT_CARD_PAISE,
  MIN_GIFT_CARD_PAISE,
} from "./giftCards.constants.ts";

export const createGiftCardArgsSchema = z.strictObject({
  input: z.strictObject({
    amountPaise: wholeNumber(MIN_GIFT_CARD_PAISE, MAX_GIFT_CARD_PAISE),
    customerEmail: z
      .string()
      .trim()
      .toLowerCase()
      .nullish()
      .transform((email) => email || null),
    expiresAt: optionalDateSchema.refine((date) => !date || date > new Date(), {
      error: GIFT_CARD_PAST_END_MESSAGE,
    }),
  }),
});

export type GiftCardInput = z.infer<typeof createGiftCardArgsSchema>["input"];

export const setGiftCardActiveArgsSchema = z.strictObject({
  id: idSchema,
  isActive: z.boolean(),
});

export const applyGiftCardArgsSchema = z.strictObject({
  code: z.string().max(100).transform(normalizeGiftCardCode),
});

export const removeGiftCardArgsSchema = z.strictObject({ id: idSchema });
