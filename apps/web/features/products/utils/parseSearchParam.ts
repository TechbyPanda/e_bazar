import { SEARCH_MAX_LENGTH } from "@/features/products/products.constants";

/** The `?q` value from the URL as a search the API accepts; undefined means no search. */
export function parseSearchParam(value: string | string[] | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  return value.replaceAll("\0", "").trim().slice(0, SEARCH_MAX_LENGTH).trim() || undefined;
}
