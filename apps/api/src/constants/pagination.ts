// Every list endpoint returns at most DEFAULT_LIMIT items unless the request asks for a different limit,
// and never more than MAX_LIMIT. Without a page, it returns the first one.
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 50;
