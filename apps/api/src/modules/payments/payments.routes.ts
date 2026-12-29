import express, { Router } from "express";
import { JSON_BODY_LIMIT } from "#constants/server";
import * as paymentsController from "./payments.controller.ts";

// REST, because the gateways decide what they send. Mounted before express.json(): the signature is over the bytes
// exactly as they arrived.
const paymentsRouter = Router();

paymentsRouter.post(
  "/:gateway/webhook",
  express.raw({ type: () => true, limit: JSON_BODY_LIMIT }),
  paymentsController.receiveWebhook,
);

export default paymentsRouter;
