import type { Product } from "@repo/shared";
import { PRODUCTS_PAGE_SIZE } from "@/features/products/products.constants";
import { postGraphql } from "@/lib/graphql";

// Only what the product lists show: ProductCard's fields plus id for the list key, and the page numbers.
export const PRODUCT_PAGE_QUERY =
  "query ProductPage($page: Int!, $limit: Int!, $search: String) { productPage(page: $page, limit: $limit, search: $search) { page limit total totalPages items { id name pricePaise imageUrl stock } } }";

// Everything the detail page shows (it has no use for createdAt).
export const PRODUCT_DETAIL_QUERY =
  "query ProductDetail($id: ID!) { product(id: $id) { id name description pricePaise imageUrl stock } }";

export type ProductSummary = Pick<Product, "id" | "name" | "pricePaise" | "imageUrl" | "stock">;

export type ProductSummaryPage = {
  items: ProductSummary[];
  page: number;
  /** The page size the API used. */
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductDetails = Pick<
  Product,
  "id" | "name" | "description" | "pricePaise" | "imageUrl" | "stock"
>;

// Server-only: the browser never calls the API. Newest products first, PRODUCTS_PAGE_SIZE per page.
// With a search, only products whose name contains it.
export async function getProductPage({
  page,
  search,
}: {
  page: number;
  search?: string;
}): Promise<ProductSummaryPage> {
  const data = await postGraphql<{ productPage: ProductSummaryPage }>(
    "product page",
    PRODUCT_PAGE_QUERY,
    { page, limit: PRODUCTS_PAGE_SIZE, ...(search && { search }) },
  );
  return data.productPage;
}

// null: no product has this id (the API answers null for unknown and malformed ids alike).
export async function getProduct(id: string): Promise<ProductDetails | null> {
  const data = await postGraphql<{ product: ProductDetails | null }>(
    "product",
    PRODUCT_DETAIL_QUERY,
    { id },
  );
  return data.product;
}
