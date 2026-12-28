import { NotFoundError } from "../../errors/AppError.ts";
import { PRODUCT_NOT_FOUND_MESSAGE } from "./products.constants.ts";
import type { Product } from "./products.repository.ts";
import * as productsRepository from "./products.repository.ts";

export type ProductPage = {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// With a search, the page and the totals cover only the products whose name contains it.
// Offset paging over the newest-first list. The page and the total are two reads, so a product added
// in between can make them disagree by one; accepted at this size (M12 spec, edge cases).
export async function listProducts({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string | undefined;
}): Promise<ProductPage> {
  const [items, total] = await Promise.all([
    productsRepository.listProducts({ skip: (page - 1) * limit, limit, search }),
    productsRepository.countProducts({ search }),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function getProduct(id: string): Promise<Product> {
  const product = await productsRepository.findProductById(id);
  if (!product) throw new NotFoundError(PRODUCT_NOT_FOUND_MESSAGE);
  return product;
}
