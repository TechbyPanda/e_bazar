import { pipeline } from "node:stream/promises";
import type { RequestHandler } from "express";
import type { OrderFilter } from "./orders.repository.ts";
import * as ordersService from "./orders.service.ts";

// Written piece by piece while the orders are read, so 10,000 of them never sit in memory together.
// res.locals.query is set by validateQuery in orders.admin.routes.ts.
export const exportOrders: RequestHandler<
  unknown,
  unknown,
  unknown,
  unknown,
  { query: OrderFilter }
> = async (_req, res) => {
  const lines = await ordersService.exportOrders(res.locals.query);
  res.status(200).set("Cache-Control", "private, no-store").attachment("orders.csv");
  try {
    await pipeline(lines, res);
  } catch (error) {
    // The admin pressed Cancel or closed the page: not a problem.
    if ((error as NodeJS.ErrnoException).code === "ERR_STREAM_PREMATURE_CLOSE") return;
    // pipeline has closed the connection, so the browser sees a broken download, not a short file.
    console.error("The order export stopped", error);
  }
};
