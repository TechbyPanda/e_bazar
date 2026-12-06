import type { Product, ProductListResponse } from "@repo/shared";
import { env } from "@/config/env";

const PRODUCTS_PATH = "/api/v1/products";

// Server-only: the browser never calls the API. Newest products first (the API's default limit).
export async function getProducts(): Promise<Product[]> {
  // no-store: a re-seed shows up on the next reload.
  const response = await fetch(`${env.API_URL}${PRODUCTS_PATH}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`GET ${PRODUCTS_PATH} failed with status ${response.status}`);
  }
  const body = (await response.json()) as ProductListResponse;
  return body.items;
}
