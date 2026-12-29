// The background worker: its own process, so slow or failing emails never touch the shop. `npm run dev` starts it.
import { Worker } from "bullmq";
import { connectDb, disconnectDb } from "./config/db.ts";
import { env } from "./config/env.ts";
import { sendMail } from "./config/mailer.ts";
import { onShutdown } from "./config/shutdown.ts";
import {
  listPendingInvoiceOrderIds,
  sendInvoiceEmail,
} from "./modules/invoices/invoices.service.ts";
import {
  addInvoiceJob,
  createInvoiceQueue,
  INVOICE_QUEUE,
  type InvoiceJob,
} from "./queue/invoiceQueue.ts";
import { connectRedis } from "./queue/redis.ts";

const SWEEP_INTERVAL_MS = 60_000;

connectDb(env.MONGODB_URI);
const redis = connectRedis(env.REDIS_URL);
const queue = createInvoiceQueue(redis);

const worker = new Worker<InvoiceJob>(
  INVOICE_QUEUE,
  (job) => sendInvoiceEmail(job.data.orderId, sendMail),
  { connection: redis },
);
worker.on("completed", (job) => console.info(`Invoice email done: order ${job.data.orderId}`));
worker.on("failed", (job, error) => {
  console.error(`Invoice email failed: order ${job?.data.orderId}: ${error.message}`);
});
worker.on("error", (error) => {
  // While Redis is down, connectRedis has already said so.
  if (redis.status === "ready") console.error(error);
});

// Orders whose job was never added (Redis was down) or used up its tries.
async function queuePendingInvoices() {
  if (redis.status !== "ready") return;
  try {
    for (const orderId of await listPendingInvoiceOrderIds()) await addInvoiceJob(queue, orderId);
  } catch (error) {
    console.error("Could not look for unsent invoices", error);
  }
}

redis.on("ready", () => void queuePendingInvoices());
const sweep = setInterval(() => void queuePendingInvoices(), SWEEP_INTERVAL_MS);

// Lets the email being sent finish first.
onShutdown(async () => {
  clearInterval(sweep);
  await worker.close();
  redis.disconnect();
  await disconnectDb();
});
