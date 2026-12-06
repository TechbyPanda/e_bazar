import { z } from "zod";
import { DEFAULT_LIMIT, MAX_LIMIT } from "../../constants/pagination.ts";

const LIMIT_MESSAGE = `must be a whole number between 1 and ${MAX_LIMIT}`;

// Query values arrive as strings (or arrays when repeated); coerce, then check the range.
export const listProductsQuerySchema = z.strictObject({
  limit: z.coerce
    .number({ error: LIMIT_MESSAGE })
    .int({ error: LIMIT_MESSAGE })
    .min(1, { error: LIMIT_MESSAGE })
    .max(MAX_LIMIT, { error: LIMIT_MESSAGE })
    .default(DEFAULT_LIMIT),
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
