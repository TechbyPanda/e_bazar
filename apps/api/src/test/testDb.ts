// Throwaway MongoDB for tests: a single-node replica set (like Docker's rs0), never the Docker database.
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import { disconnectDb } from "../config/db.ts";

// Starting mongod takes a few seconds, more than Vitest's 10s hook default on a slow machine.
export const TEST_DB_HOOK_TIMEOUT_MS = 60_000;

let replSet: MongoMemoryReplSet | undefined;

export async function startTestDb() {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
}

// Separate from start so a test can check behaviour while the API is not connected yet.
export async function connectTestDb() {
  if (!replSet) throw new Error("startTestDb() must run before connectTestDb()");
  await mongoose.connect(replSet.getUri());
}

export async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

export async function stopTestDb() {
  // Disconnect first, through the app's own function, so no open handle keeps Vitest from exiting.
  await disconnectDb();
  await replSet?.stop();
  replSet = undefined;
}
