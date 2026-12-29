import { z } from "zod";
import { passwordSchema } from "#modules/auth/auth.validator";
import { idSchema } from "#validation/rules";

export const setUserPasswordArgsSchema = z.strictObject({
  id: idSchema,
  password: passwordSchema,
});
