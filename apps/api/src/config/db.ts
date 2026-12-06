import mongoose from "mongoose";
import { DB_RETRY_DELAY_MS, DB_SERVER_SELECTION_TIMEOUT_MS } from "../constants/server.ts";

let retryTimer: NodeJS.Timeout | undefined;
let hasConnected = false;
let isClosing = false;

mongoose.connection.on("connected", () => {
  hasConnected = true;
  console.info("MongoDB connected");
});

mongoose.connection.on("disconnected", () => {
  if (hasConnected && !isClosing) console.error("MongoDB connection lost, reconnecting");
});

async function tryConnect(uri: string) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: DB_SERVER_SELECTION_TIMEOUT_MS });
  } catch {
    if (isClosing) return;
    console.error(`MongoDB not reachable, retrying in ${DB_RETRY_DELAY_MS / 1000}s`);
    retryTimer = setTimeout(() => void tryConnect(uri), DB_RETRY_DELAY_MS);
  }
}

export function connectDb(uri: string) {
  void tryConnect(uri);
}

export function isDbReady() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}

export async function disconnectDb() {
  isClosing = true;
  clearTimeout(retryTimer);
  await mongoose.disconnect();
  console.info("MongoDB closed");
}
