import { Router } from "express";
import { validateParams, validateQuery } from "../../middleware/validate.ts";
import * as productsController from "./products.controller.ts";
import { listProductsQuerySchema, productIdParamsSchema } from "./products.validator.ts";

const productsRouter = Router();

productsRouter.get("/", validateQuery(listProductsQuerySchema), productsController.listProducts);
productsRouter.get("/:id", validateParams(productIdParamsSchema), productsController.getProduct);

export default productsRouter;
