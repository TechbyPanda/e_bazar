import { FIRST_PAGE } from "@/features/products/products.constants";

export const ELLIPSIS = "ellipsis";

export type PageItem = number | typeof ELLIPSIS;

/**
 * The page numbers a pager shows: the first, the last, and the current one with its neighbours, with
 * ELLIPSIS for each gap. A gap of exactly one page shows that page instead, since "…" would take its place.
 * (5, 12) → [1, …, 4, 5, 6, …, 12]
 */
export function getPageItems(current: number, total: number): PageItem[] {
  if (total < FIRST_PAGE) return [];

  const shown = [...new Set([FIRST_PAGE, current - 1, current, current + 1, total])]
    .filter((page) => page >= FIRST_PAGE && page <= total)
    .sort((a, b) => a - b);

  return shown.flatMap((page, index): PageItem[] => {
    const previous = shown[index - 1];
    if (previous === undefined || page - previous === 1) return [page];
    if (page - previous === 2) return [previous + 1, page];
    return [ELLIPSIS, page];
  });
}
