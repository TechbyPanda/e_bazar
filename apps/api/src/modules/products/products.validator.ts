import { z } from "zod";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "#constants/pagination";
import {
  DESCRIPTION_MAX_LENGTH,
  IMAGE_URL_MAX_LENGTH,
  MAX_PRICE_PAISE,
  MAX_STOCK_CHANGE,
  NAME_MAX_LENGTH,
  SEARCH_MAX_LENGTH,
} from "./products.constants.ts";

const PAGE_MESSAGE = "must be a whole number of 1 or more";
const LIMIT_MESSAGE = `must be a whole number between 1 and ${MAX_LIMIT}`;
const SEARCH_MESSAGE = `must be text of at most ${SEARCH_MAX_LENGTH} characters`;
const SEARCH_NULL_MESSAGE = "must not contain null characters";
const PRODUCT_ID_MESSAGE = "must be a valid product id";
// A MongoDB ObjectId as text: 24 hex characters.
const PRODUCT_ID_PATTERN = /^[a-f\d]{24}$/i;

// Query values arrive as strings (or arrays when repeated); coerce, then check the range.
export const listProductsQuerySchema = z.strictObject({
  page: z.coerce
    .number({ error: PAGE_MESSAGE })
    .int({ error: PAGE_MESSAGE })
    .min(1, { error: PAGE_MESSAGE })
    .default(DEFAULT_PAGE),
  limit: z.coerce
    .number({ error: LIMIT_MESSAGE })
    .int({ error: LIMIT_MESSAGE })
    .min(1, { error: LIMIT_MESSAGE })
    .max(MAX_LIMIT, { error: LIMIT_MESSAGE })
    .default(DEFAULT_LIMIT),
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

// GraphQL only: the REST list keeps rejecting `search`. Blank and null both mean "no search".
export const searchProductsQuerySchema = listProductsQuerySchema.extend({
  search: z
    .string({ error: SEARCH_MESSAGE })
    .trim()
    .max(SEARCH_MAX_LENGTH, { error: SEARCH_MESSAGE })
    // MongoDB refuses a regular expression with a null byte, which would surface as an internal error.
    .refine((search) => !search.includes("\0"), { error: SEARCH_NULL_MESSAGE })
    .nullish()
    .transform((search) => search || undefined),
});

export const productIdSchema = z.string().regex(PRODUCT_ID_PATTERN, { error: PRODUCT_ID_MESSAGE });

export const productIdParamsSchema = z.object({ id: productIdSchema });

export type ProductIdParams = z.infer<typeof productIdParamsSchema>;

// Arguments of the admin's operations (GraphQL only).

const PRICE_MESSAGE = `must be a whole number of paise from 1 to ${MAX_PRICE_PAISE}`;
const IMAGE_URL_MESSAGE =
  "must be a link that starts with https://, or a picture of the shop such as /images/products/lamp.jpg";
// A file of the web app itself, such as the sample products' pictures. No "..", and no "//other-site.example".
const OWN_IMAGE_PATTERN = /^\/images\/products\/[\w-]+\.(jpg|png|webp)$/;
const STOCK_MESSAGE = `must be a whole number from 0 to ${MAX_STOCK_CHANGE}`;
const STOCK_CHANGE_MESSAGE = `must be a whole number from -${MAX_STOCK_CHANGE} to ${MAX_STOCK_CHANGE}, but not 0`;

const productDetailsSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, { error: "is required" })
    .max(NAME_MAX_LENGTH, { error: `must be at most ${NAME_MAX_LENGTH} characters` }),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, { error: `must be at most ${DESCRIPTION_MAX_LENGTH} characters` }),
  pricePaise: z
    .number()
    .int({ error: PRICE_MESSAGE })
    .min(1, { error: PRICE_MESSAGE })
    .max(MAX_PRICE_PAISE, { error: PRICE_MESSAGE }),
  // Shown in every shopper's browser, so only encrypted links and never "javascript:" or "data:".
  imageUrl: z
    .string()
    .trim()
    .max(IMAGE_URL_MAX_LENGTH, { error: IMAGE_URL_MESSAGE })
    .pipe(
      z.union([z.url({ protocol: /^https$/ }), z.string().regex(OWN_IMAGE_PATTERN)], {
        error: IMAGE_URL_MESSAGE,
      }),
    ),
});

export const createProductArgsSchema = z.strictObject({
  input: productDetailsSchema.extend({
    stock: z
      .number()
      .int({ error: STOCK_MESSAGE })
      .min(0, { error: STOCK_MESSAGE })
      .max(MAX_STOCK_CHANGE, { error: STOCK_MESSAGE }),
  }),
});

export const updateProductArgsSchema = z.strictObject({
  id: productIdSchema,
  input: productDetailsSchema,
});

export const adjustStockArgsSchema = z.strictObject({
  id: productIdSchema,
  change: z
    .number()
    .int({ error: STOCK_CHANGE_MESSAGE })
    .min(-MAX_STOCK_CHANGE, { error: STOCK_CHANGE_MESSAGE })
    .max(MAX_STOCK_CHANGE, { error: STOCK_CHANGE_MESSAGE })
    .refine((change) => change !== 0, { error: STOCK_CHANGE_MESSAGE }),
});

export const setProductHiddenArgsSchema = z.strictObject({
  id: productIdSchema,
  isHidden: z.boolean(),
});
