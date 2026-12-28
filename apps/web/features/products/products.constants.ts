// 12 fills the grid's 2, 3 and 4 columns evenly. The API's own default (20) isn't used by the web.
export const PRODUCTS_PAGE_SIZE = 12;

export const FIRST_PAGE = 1;

// Largest GraphQL Int (32-bit); a bigger page number in the URL can't be sent to the API.
export const MAX_PAGE = 2_147_483_647;

// The products section's id (ProductsSection), the target of links that jump to the grid.
export const PRODUCTS_SECTION_ID = "products";

export const PRODUCTS_SECTION_TITLES = {
  latest: "Latest products",
  all: "All products",
} as const;

export const PAGER_LABELS = {
  navigation: "Pagination",
  previous: "‹ Previous",
  next: "Next ›",
} as const;

// The search text's name in the URL: /products?q=shoe.
export const SEARCH_PARAM = "q";

// The API rejects a longer search (SEARCH_MAX_LENGTH in apps/api).
export const SEARCH_MAX_LENGTH = 100;

// How long typing must pause before a search is sent.
export const SEARCH_DELAY_MS = 300;

export const SEARCH_LABELS = {
  input: "Search products",
  submit: "Search",
  searching: "Searching…",
  results: (search: string) => `Results for “${search}”`,
  clear: "Clear search",
  found: (count: number) => `${count} ${count === 1 ? "product" : "products"} found`,
  noMatch: (query: string) => `No products match “${query}”.`,
} as const;

export const RESULTS_SUMMARY_LABELS = {
  single: "Showing 1 product",
  range: (start: number, end: number, total: number) =>
    `Showing ${start}–${end} of ${total} products`,
} as const;

export const PRODUCT_DETAIL_LABELS = {
  back: "‹ Back to products",
  inStock: "In stock",
  outOfStock: "Out of stock",
} as const;

export const PRODUCT_NOT_FOUND_LABELS = {
  title: "Product not found",
  message: "We couldn't find a product at this address.",
  back: "Back to products",
} as const;

export const PRODUCT_DETAIL_STATE_LABELS = {
  loading: "Loading product…",
  error: "We couldn't load this product.",
  retry: "Try again",
} as const;
