import * as productsRepository from "./products.repository.ts";

export function listProducts({ limit }: { limit: number }) {
  return productsRepository.listProducts({ limit });
}
