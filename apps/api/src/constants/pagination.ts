// Every list endpoint returns at most DEFAULT_LIMIT items unless the request asks for a different limit,
// and never more than MAX_LIMIT. Without a page, it returns the first one.
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 50;

// One page of a list, and how much there is in total.
export type Page<TItem> = {
  items: TItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

/** `items` is the asked page, `total` counts the whole list. */
export function toPage<TItem>(
  items: TItem[],
  total: number,
  { page, limit }: { page: number; limit: number },
): Page<TItem> {
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}
