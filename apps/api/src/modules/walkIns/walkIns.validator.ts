import { z } from "zod";
import { NAME_MAX_LENGTH, PHONE_PATTERN } from "#modules/orders/orders.constants";
import { productIdSchema } from "#modules/products/products.validator";

// The same rules as an online order's name and phone: a walk-in's become the order's.
export const openWalkInArgsSchema = z.strictObject({
  input: z.strictObject({
    name: z
      .string()
      .trim()
      .min(1, { error: "is required" })
      .max(NAME_MAX_LENGTH, { error: `must be at most ${NAME_MAX_LENGTH} characters` }),
    phone: z.string().trim().regex(PHONE_PATTERN, { error: "must be a 10-digit mobile number" }),
  }),
});

export const walkInIdArgsSchema = z.strictObject({ id: productIdSchema });
