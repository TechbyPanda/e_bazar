// A pretend gateway, so the whole payment flow can be tried without an account. It never moves money, and the settings
// refuse it in production.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { model, Schema } from "mongoose";
import { z } from "zod";
import type { Gateway } from "./gateway.ts";

// A real gateway keeps this in its own database.
const demoPaymentSchema = new Schema({
  amountPaise: { type: Number, required: true },
  status: { type: String, enum: ["open", "failed", "paid", "refunded"], required: true },
});
export const DemoPaymentModel = model("DemoPayment", demoPaymentSchema);

const SIGNATURE_HEADER = "demo-signature";
// New at every start: nobody outside this process can sign a message.
const webhookSecret = randomBytes(32);

/** Signs a message as this gateway would. Real ones do the same with a secret that only they and the shop know. */
export function signDemoWebhook(body: string | Buffer) {
  return createHmac("sha256", webhookSecret).update(body).digest("hex");
}

const webhookSchema = z.object({ payment: z.string() });

export const demoGateway: Gateway = {
  method: "DEMO",
  name: "the demo gateway",
  publicKey: null,

  async start({ amountPaise }) {
    const payment = await DemoPaymentModel.create({ amountPaise, status: "open" });
    return payment._id.toString();
  },

  async check(gatewayRef) {
    const payment = await DemoPaymentModel.findById(gatewayRef).lean();
    if (!payment) throw new Error(`No demo payment ${gatewayRef}`);
    const status = payment.status === "refunded" ? "paid" : payment.status;
    return { status, amountPaise: payment.amountPaise };
  },

  async refund(gatewayRef) {
    await DemoPaymentModel.updateOne({ _id: gatewayRef }, { $set: { status: "refunded" } });
  },

  isWebhookGenuine(body, headers) {
    const expected = Buffer.from(signDemoWebhook(body));
    const received = Buffer.from(headers.get(SIGNATURE_HEADER) ?? "");
    // Takes equally long for every wrong signature, so the time tells nobody how much of it was right.
    return received.length === expected.length && timingSafeEqual(received, expected);
  },

  readWebhookRef(message) {
    return webhookSchema.safeParse(message).data?.payment ?? null;
  },
};

/** What the buyer does on a real gateway's page. */
export async function finishDemoPayment(gatewayRef: string, succeed: boolean) {
  await DemoPaymentModel.updateOne(
    { _id: gatewayRef, status: "open" },
    { $set: { status: succeed ? "paid" : "failed" } },
  );
}
