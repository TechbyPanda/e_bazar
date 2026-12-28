import { z } from "zod";
import { emailSchema, passwordSchema } from "#modules/auth/auth.validator";
import { productIdSchema } from "#modules/products/products.validator";
import { STORE_NAME_MAX_LENGTH } from "./stores.constants.ts";

// For a store, `name` is the store's name; for an analytics account, the person's.
export const createAccountArgsSchema = z.strictObject({
  input: z.strictObject({
    name: z
      .string()
      .trim()
      .min(1, { error: "is required" })
      .max(STORE_NAME_MAX_LENGTH, { error: `must be at most ${STORE_NAME_MAX_LENGTH} characters` }),
    email: emailSchema,
    password: passwordSchema,
  }),
});

export type AccountInput = z.infer<typeof createAccountArgsSchema>["input"];

export const setStoreActiveArgsSchema = z.strictObject({
  id: productIdSchema,
  isActive: z.boolean(),
});
