import { Queue } from "bullmq";
import type { Redis } from "ioredis";
import { connectRedis } from "./redis.ts";

export const INVOICE_QUEUE = "invoice-emails";
// Waits 10, 20, 40 and 80 seconds between the tries.
const ATTEMPTS = 5;
const FIRST_RETRY_DELAY_MS = 10_000;

/** Only the id: the worker reads the order itself, so the job can't hold old or private data. */
export type InvoiceJob = { orderId: string };

let redis: Redis | undefined;
let queue: Queue<InvoiceJob> | undefined;

export function connectInvoiceQueue(url: string) {
  redis = connectRedis(url);
  queue = createInvoiceQueue(redis);
}

export function disconnectInvoiceQueue() {
  redis?.disconnect();
}

export function createInvoiceQueue(connection: Redis) {
  const invoiceQueue = new Queue<InvoiceJob>(INVOICE_QUEUE, { connection });
  // connectRedis already logs a lost connection.
  invoiceQueue.on("error", () => undefined);
  return invoiceQueue;
}

export async function addInvoiceJob(invoiceQueue: Queue<InvoiceJob>, orderId: string) {
  await invoiceQueue.add(
    "send",
    { orderId },
    {
      // One job per order: adding it again while it waits or runs does nothing.
      jobId: orderId,
      attempts: ATTEMPTS,
      backoff: { type: "exponential", delay: FIRST_RETRY_DELAY_MS },
      // A finished job would block its id. The order itself remembers whether the email was sent.
      removeOnComplete: true,
      removeOnFail: true,
    },
  );
}

// Never fails and is never waited for: an order counts even when Redis is down. The worker finds it later, because
// the order still says "pending".
export async function queueInvoiceEmail(orderId: string): Promise<void> {
  if (!queue || redis?.status !== "ready") return;
  try {
    await addInvoiceJob(queue, orderId);
  } catch (error) {
    console.error(`Could not queue the invoice email of order ${orderId}`, error);
  }
}
