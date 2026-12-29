import { z } from "zod";
import { idSchema, pageSchema, requiredText } from "#validation/rules";
import {
  ADDRESS_MAX_LENGTH,
  NAME_MAX_LENGTH,
  ORDER_CHANNELS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PHONE_PATTERN,
} from "./orders.constants.ts";

export const phoneSchema = z
  .string()
  .trim()
  .regex(PHONE_PATTERN, { error: "must be a 10-digit mobile number" });

// null: the caller doesn't mind what it costs.
const expectedPaiseSchema = z
  .int()
  .nullish()
  .transform((paise) => paise ?? undefined);

const paymentMethodSchema = z
  .enum(PAYMENT_METHODS)
  .nullish()
  .transform((method) => method ?? undefined);

export const placeStoreOrderArgsSchema = z.strictObject({
  expectedPaise: expectedPaiseSchema,
  paymentMethod: paymentMethodSchema,
});

export const placeOrderArgsSchema = z.strictObject({
  expectedPaise: expectedPaiseSchema,
  paymentMethod: paymentMethodSchema,
  input: z.strictObject({
    name: requiredText(NAME_MAX_LENGTH),
    phone: phoneSchema,
    address: requiredText(ADDRESS_MAX_LENGTH),
  }),
});

export type DeliveryDetails = z.infer<typeof placeOrderArgsSchema>["input"];

export const orderIdArgsSchema = z.strictObject({ id: z.string() });

const orderStatusSchema = z.enum(ORDER_STATUSES);

// Same paging rules as the products list. null means every one.
export const listOrdersArgsSchema = pageSchema.extend({
  status: orderStatusSchema.nullish().transform((status) => status ?? undefined),
  channel: z
    .enum(ORDER_CHANNELS)
    .nullish()
    .transform((channel) => channel ?? undefined),
  storeId: idSchema.nullish().transform((storeId) => storeId ?? undefined),
});

// The same filter without the pages.
export const exportOrdersQuerySchema = listOrdersArgsSchema.omit({ page: true, limit: true });

export const advanceOrderArgsSchema = z.strictObject({
  id: idSchema,
  to: orderStatusSchema,
});
