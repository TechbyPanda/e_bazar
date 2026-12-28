import { z } from "zod";
import { productIdSchema } from "#modules/products/products.validator";
import { MAX_QUANTITY_PER_ITEM, QUANTITY_MESSAGE } from "./cart.constants.ts";

const quantitySchema = z
  .number({ error: QUANTITY_MESSAGE })
  .int({ error: QUANTITY_MESSAGE })
  .min(1, { error: QUANTITY_MESSAGE })
  .max(MAX_QUANTITY_PER_ITEM, { error: QUANTITY_MESSAGE });

export const cartItemArgsSchema = z.strictObject({
  productId: productIdSchema,
  quantity: quantitySchema,
});

export type CartItemArgs = z.infer<typeof cartItemArgsSchema>;

export const removeFromCartArgsSchema = z.strictObject({ productId: productIdSchema });
