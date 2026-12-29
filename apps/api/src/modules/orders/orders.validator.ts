import { z } from "zod";
import { listProductsQuerySchema, productIdSchema } from "#modules/products/products.validator";
import {
  ADDRESS_MAX_LENGTH,
  NAME_MAX_LENGTH,
  ORDER_CHANNELS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PHONE_PATTERN,
} from "./orders.constants.ts";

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

const orderStatusSchema = z.enum(ORDER_STATUSES);

// Same paging rules as the products list. null means every one.
export const listOrdersArgsSchema = listProductsQuerySchema.extend({
  status: orderStatusSchema.nullish().transform((status) => status ?? undefined),
  channel: z
    .enum(ORDER_CHANNELS)
    .nullish()
    .transform((channel) => channel ?? undefined),
  storeId: productIdSchema.nullish().transform((storeId) => storeId ?? undefined),
});

// The same filter without the pages.
export const exportOrdersQuerySchema = listOrdersArgsSchema.omit({ page: true, limit: true });

export const advanceOrderArgsSchema = z.strictObject({
  id: productIdSchema,
  to: orderStatusSchema,
});
