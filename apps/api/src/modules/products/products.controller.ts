import type { RequestHandler } from "express";
import * as productsService from "./products.service.ts";
import type { ListProductsQuery } from "./products.validator.ts";

// res.locals.query is set by validateQuery(listProductsQuerySchema) in products.routes.ts.
type ListProductsLocals = { query: ListProductsQuery };

export const listProducts: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  unknown,
  ListProductsLocals
> = async (_req, res) => {
  const items = await productsService.listProducts({ limit: res.locals.query.limit });
  res.status(200).json({ items });
};
