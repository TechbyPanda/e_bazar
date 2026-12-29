import type { Server } from "node:http";
import { app } from "./app.ts";
import { connectDb, disconnectDb } from "./config/db.ts";
import { env } from "./config/env.ts";
import { onShutdown } from "./config/shutdown.ts";
import { connectInvoiceQueue, disconnectInvoiceQueue } from "./queue/invoiceQueue.ts";

// Express 5 passes listen errors (e.g. port already in use) to this callback instead of throwing.
const server = app.listen(env.PORT, (error) => {
  if (error) {
    console.error(`Cannot start API on port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.info(`API listening on http://localhost:${env.PORT}`);
});

connectDb(env.MONGODB_URI);
connectInvoiceQueue(env.REDIS_URL);

function closeServer(httpServer: Server) {
  return new Promise<void>((resolve, reject) => {
    httpServer.close((err) => (err ? reject(err) : resolve()));
  });
}

// Stop taking requests, let in-flight ones finish, then close the connections.
onShutdown(async () => {
  await closeServer(server);
  disconnectInvoiceQueue();
  await disconnectDb();
});
