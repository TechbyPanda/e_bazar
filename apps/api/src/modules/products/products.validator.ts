import { z } from "zod";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "../../constants/pagination.ts";
import { SEARCH_MAX_LENGTH } from "./products.constants.ts";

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
