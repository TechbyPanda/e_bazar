import { NotFoundError, ValidationError } from "../../errors/AppError.ts";
import { notEnoughStockMessage, PRODUCT_NOT_FOUND_MESSAGE } from "./products.constants.ts";
import type { AdminProduct, NewProduct, Product, ProductDetails } from "./products.repository.ts";
import * as productsRepository from "./products.repository.ts";

export type Page<TItem> = {
  items: TItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductPage = Page<Product>;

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

// The functions below are for the admin only; the resolvers check that.

export async function listAdminProducts({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string | undefined;
}): Promise<Page<AdminProduct>> {
  const [items, total] = await Promise.all([
    productsRepository.listAdminProducts({ skip: (page - 1) * limit, limit, search }),
    productsRepository.countAdminProducts({ search }),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

function assertFound(product: AdminProduct | null): AdminProduct {
  if (!product) throw new NotFoundError(PRODUCT_NOT_FOUND_MESSAGE);
  return product;
}

export function findAdminProduct(id: string): Promise<AdminProduct | null> {
  return productsRepository.findAdminProductById(id);
}

export function createProduct(product: NewProduct): Promise<AdminProduct> {
  return productsRepository.createProduct(product);
}

export async function updateProduct(id: string, details: ProductDetails): Promise<AdminProduct> {
  return assertFound(await productsRepository.updateProduct(id, details));
}

export async function setProductHidden(id: string, isHidden: boolean): Promise<AdminProduct> {
  return assertFound(await productsRepository.updateProduct(id, { isHidden }));
}

export async function adjustStock(id: string, change: number): Promise<AdminProduct> {
  const changed = await productsRepository.changeStock(id, change);
  if (changed) return changed;

  const { stock } = assertFound(await productsRepository.findAdminProductById(id));
  throw new ValidationError(notEnoughStockMessage(stock));
}
