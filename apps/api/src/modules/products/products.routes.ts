import { Router } from "express";
import { validateQuery } from "../../middleware/validate.ts";
import * as productsController from "./products.controller.ts";
import { listProductsQuerySchema } from "./products.validator.ts";

const productsRouter = Router();

productsRouter.get("/", validateQuery(listProductsQuerySchema), productsController.listProducts);

export default productsRouter;
