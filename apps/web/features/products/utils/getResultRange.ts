type ResultRangeInput = { page: number; pageSize: number; total: number };

/** Positions (from 1) of the first and last product on a page; 0 and 0 when the page has none. */
export function getResultRange({ page, pageSize, total }: ResultRangeInput) {
  const skipped = (page - 1) * pageSize;
  if (skipped >= total) return { start: 0, end: 0 };
  return { start: skipped + 1, end: Math.min(skipped + pageSize, total) };
}
