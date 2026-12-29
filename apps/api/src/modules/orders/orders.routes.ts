import { Router } from "express";
import { onlySignedIn } from "#middleware/auth";
import * as invoicesController from "#modules/invoices/invoices.controller";

// Files only: everything else about orders is GraphQL.
const ordersRouter = Router();

ordersRouter.get("/:id/invoice", onlySignedIn, invoicesController.getInvoice);

export default ordersRouter;
