import { z } from "zod";
import { passwordSchema } from "#modules/auth/auth.validator";
import { productIdSchema } from "#modules/products/products.validator";

export const setUserPasswordArgsSchema = z.strictObject({
  id: productIdSchema,
  password: passwordSchema,
});
