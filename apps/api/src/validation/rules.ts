import { z } from "zod";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "#constants/pagination";

// Zod rules that several modules use. A rule of one module stays in that module's validator.

const PAGE_MESSAGE = "must be a whole number of 1 or more";
const LIMIT_MESSAGE = `must be a whole number between 1 and ${MAX_LIMIT}`;

/** Which page of a list. REST sends text (or arrays when repeated), so values are converted before they are checked. */
export const pageSchema = z.strictObject({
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

/** The id of anything in the database: a MongoDB ObjectId as text, 24 hex characters. */
export const idSchema = z
  .string()
  // The database takes capitals too, but the code compares ids as text, and stored ones are in small letters.
  .toLowerCase()
  // Says "product" for every kind of id, because it began there and the message is part of the API now.
  .regex(/^[a-f\d]{24}$/, { error: "must be a valid product id" });

export function requiredText(maxLength: number) {
  return z
    .string()
    .trim()
    .min(1, { error: "is required" })
    .max(maxLength, { error: `must be at most ${maxLength} characters` });
}

export function wholeNumber(min: number, max: number) {
  const error = `must be a whole number from ${min} to ${max}`;
  return z.number({ error }).int({ error }).min(min, { error }).max(max, { error });
}

/** Text such as 2026-12-31T00:00:00+05:30 → Date; left out → null. */
export const optionalDateSchema = z.iso
  .datetime({ offset: true, error: "must be a date and time, e.g. 2026-12-31T00:00:00+05:30" })
  .transform((text) => new Date(text))
  .nullish()
  .transform((date) => date ?? null);
