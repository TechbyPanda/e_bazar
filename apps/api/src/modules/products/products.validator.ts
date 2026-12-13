import { z } from "zod";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "../../constants/pagination.ts";

const PAGE_MESSAGE = "must be a whole number of 1 or more";
const LIMIT_MESSAGE = `must be a whole number between 1 and ${MAX_LIMIT}`;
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

export const productIdSchema = z.string().regex(PRODUCT_ID_PATTERN, { error: PRODUCT_ID_MESSAGE });

export const productIdParamsSchema = z.object({ id: productIdSchema });

export type ProductIdParams = z.infer<typeof productIdParamsSchema>;
