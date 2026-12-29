import { FIRST_PAGE, MAX_PAGE } from "@/features/products/products.constants";

const WHOLE_NUMBER = /^\d+$/;

/**
 * The `?page` value from the URL as a page number. Anything that isn't one page number the API can take
 * ("abc", "0", "1.5", a repeated `page`) means the first page: it's the shopper's typing, not API data.
 */
export function parsePageParam(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !WHOLE_NUMBER.test(value)) return FIRST_PAGE;

  const page = Number(value);
  return page >= FIRST_PAGE && page <= MAX_PAGE ? page : FIRST_PAGE;
}
