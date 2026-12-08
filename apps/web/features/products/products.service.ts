import type { Product } from "@repo/shared";
import { env } from "@/config/env";
import { PRODUCTS_PAGE_SIZE } from "@/features/products/products.constants";

const GRAPHQL_PATH = "/graphql";

// Only what the home page shows: ProductCard's fields plus id for the list key, and the page numbers.
export const PRODUCT_PAGE_QUERY =
  "query HomeProducts($page: Int!, $limit: Int!) { productPage(page: $page, limit: $limit) { page total totalPages items { id name pricePaise imageUrl stock } } }";

// Everything the detail page shows (it has no use for createdAt).
export const PRODUCT_DETAIL_QUERY =
  "query ProductDetail($id: ID!) { product(id: $id) { id name description pricePaise imageUrl stock } }";

export type ProductSummary = Pick<Product, "id" | "name" | "pricePaise" | "imageUrl" | "stock">;

export type ProductSummaryPage = {
  items: ProductSummary[];
  page: number;
  total: number;
  totalPages: number;
};

export type ProductDetails = Pick<
  Product,
  "id" | "name" | "description" | "pricePaise" | "imageUrl" | "stock"
>;

type GraphqlError = { message: string };

// GraphQL answers data, or errors (data null or partial): errors is checked first, so data is set after it.
type GraphqlResponse<TData> = {
  data: TData;
  errors?: GraphqlError[];
};

// Sends one query; throws on a non-OK status or any GraphQL error, so callers only see real data.
// `name` labels the error ("product query failed: ...").
async function postGraphql<TData>(
  name: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<TData> {
  const response = await fetch(`${env.API_URL}${GRAPHQL_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // GraphQL over HTTP: with this media type, a query the server can't run answers 400, not 200.
      Accept: "application/graphql-response+json",
    },
    body: JSON.stringify({ query, variables }),
    // no-store: a re-seed shows up on the next reload.
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`POST ${GRAPHQL_PATH} failed with status ${response.status}`);
  }

  const body = (await response.json()) as GraphqlResponse<TData>;
  // A failed resolver still answers 200, so the errors array is the only sign something went wrong.
  if (body.errors) {
    const messages = body.errors.map((error) => error.message).join("; ");
    throw new Error(`${name} query failed: ${messages}`);
  }
  return body.data;
}

// Server-only: the browser never calls the API. Newest products first, PRODUCTS_PAGE_SIZE per page.
export async function getProductPage(page: number): Promise<ProductSummaryPage> {
  const data = await postGraphql<{ productPage: ProductSummaryPage }>(
    "product page",
    PRODUCT_PAGE_QUERY,
    { page, limit: PRODUCTS_PAGE_SIZE },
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
