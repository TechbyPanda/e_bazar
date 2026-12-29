import { Router } from "express";
import { onlyAdmin } from "#middleware/auth";
import { validateQuery } from "#middleware/validate";
import * as ordersController from "./orders.controller.ts";
import { exportOrdersQuerySchema } from "./orders.validator.ts";

// Files only: everything else the admin does with orders is GraphQL.
const adminOrdersRouter = Router();

adminOrdersRouter.get(
  "/export",
  onlyAdmin,
  validateQuery(exportOrdersQuerySchema),
  ordersController.exportOrders,
);

export default adminOrdersRouter;
