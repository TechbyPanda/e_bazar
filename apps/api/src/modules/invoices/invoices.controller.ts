import type { RequestHandler } from "express";
import type { SignedInLocals } from "#middleware/auth";
import * as invoicesService from "./invoices.service.ts";

// res.locals.user is set by onlySignedIn in orders.routes.ts.
export const getInvoice: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  unknown,
  SignedInLocals
> = async (req, res) => {
  const id = String(req.params.id);
  const pdf = await invoicesService.getInvoice(res.locals.user, id);
  res
    .status(200)
    .set("Cache-Control", "private, no-store")
    .attachment(`invoice-${id}.pdf`)
    .send(pdf);
};
