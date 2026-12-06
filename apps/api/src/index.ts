import type { Server } from "node:http";
import { app } from "./app.ts";
import { connectDb, disconnectDb } from "./config/db.ts";
import { env } from "./config/env.ts";
import { SHUTDOWN_TIMEOUT_MS } from "./constants/server.ts";

// Express 5 passes listen errors (e.g. port already in use) to this callback instead of throwing.
const server = app.listen(env.PORT, (error) => {
  if (error) {
    console.error(`Cannot start API on port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.info(`API listening on http://localhost:${env.PORT}`);
});

connectDb(env.MONGODB_URI);

let isShuttingDown = false;

function closeServer(httpServer: Server) {
  return new Promise<void>((resolve, reject) => {
    httpServer.close((err) => (err ? reject(err) : resolve()));
  });
}

// Stop taking requests, let in-flight ones finish, close MongoDB, exit.
async function shutdown(signal: NodeJS.Signals) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.info(`${signal} received. Shutting down...`);

  const forceExit = setTimeout(() => {
    console.error(`Shutdown took longer than ${SHUTDOWN_TIMEOUT_MS / 1000}s, forcing exit`);
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExit.unref();

  try {
    await closeServer(server);
    await disconnectDb();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

process.on("SIGINT", (signal) => void shutdown(signal));
process.on("SIGTERM", (signal) => void shutdown(signal));
