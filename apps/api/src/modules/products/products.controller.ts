import type { RequestHandler } from "express";
import * as productsService from "./products.service.ts";
import type { ListProductsQuery, ProductIdParams } from "./products.validator.ts";

// res.locals.query is set by validateQuery(listProductsQuerySchema) in products.routes.ts.
type ListProductsLocals = { query: ListProductsQuery };

export const listProducts: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  unknown,
  ListProductsLocals
> = async (_req, res) => {
  const { page, limit } = res.locals.query;
  const productPage = await productsService.listProducts({ page, limit });
  res.status(200).json(productPage);
};

// res.locals.params is set by validateParams(productIdParamsSchema) in products.routes.ts.
type GetProductLocals = { params: ProductIdParams };

export const getProduct: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  unknown,
  GetProductLocals
> = async (_req, res) => {
  const product = await productsService.getProduct(res.locals.params.id);
  res.status(200).json(product);
};
