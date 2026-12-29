import { z } from "zod";
import { NAME_MAX_LENGTH } from "#modules/orders/orders.constants";
import { phoneSchema } from "#modules/orders/orders.validator";
import { idSchema, requiredText } from "#validation/rules";

// The same rules as an online order's name and phone: a walk-in's become the order's.
export const openWalkInArgsSchema = z.strictObject({
  input: z.strictObject({
    name: requiredText(NAME_MAX_LENGTH),
    phone: phoneSchema,
  }),
});

export const walkInIdArgsSchema = z.strictObject({ id: idSchema });
