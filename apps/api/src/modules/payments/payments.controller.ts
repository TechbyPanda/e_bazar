import type { RequestHandler } from "express";
import * as paymentsService from "./payments.service.ts";

export const receiveWebhook: RequestHandler<{ gateway: string }> = async (req, res) => {
  // Without a body, express.raw leaves something else here.
  const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  const headers = new Headers(
    Object.entries(req.headers).map(([name, value]): [string, string] => [name, String(value)]),
  );
  await paymentsService.handleWebhook(req.params.gateway, body, headers);
  res.status(204).end();
};
