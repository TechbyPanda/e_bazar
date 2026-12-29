import { z } from "zod";
import { emailSchema, passwordSchema } from "#modules/auth/auth.validator";
import { idSchema, requiredText } from "#validation/rules";
import { STORE_NAME_MAX_LENGTH } from "./stores.constants.ts";

// For a store, `name` is the store's name; for an analytics account, the person's.
export const createAccountArgsSchema = z.strictObject({
  input: z.strictObject({
    name: requiredText(STORE_NAME_MAX_LENGTH),
    email: emailSchema,
    password: passwordSchema,
  }),
});

export type AccountInput = z.infer<typeof createAccountArgsSchema>["input"];

export const setStoreActiveArgsSchema = z.strictObject({
  id: idSchema,
  isActive: z.boolean(),
});
