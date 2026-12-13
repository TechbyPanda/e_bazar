import { z } from "zod";
import { ADDRESS_MAX_LENGTH, NAME_MAX_LENGTH, PHONE_PATTERN } from "./orders.constants.ts";

export const placeOrderArgsSchema = z.strictObject({
  input: z.strictObject({
    name: z
      .string()
      .trim()
      .min(1, { error: "is required" })
      .max(NAME_MAX_LENGTH, { error: `must be at most ${NAME_MAX_LENGTH} characters` }),
    phone: z.string().trim().regex(PHONE_PATTERN, { error: "must be a 10-digit mobile number" }),
    address: z
      .string()
      .trim()
      .min(1, { error: "is required" })
      .max(ADDRESS_MAX_LENGTH, { error: `must be at most ${ADDRESS_MAX_LENGTH} characters` }),
  }),
});

export type DeliveryDetails = z.infer<typeof placeOrderArgsSchema>["input"];

export const orderIdArgsSchema = z.strictObject({ id: z.string() });
