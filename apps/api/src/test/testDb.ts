import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { inject } from "vitest";
import { disconnectDb } from "../config/db.ts";

// More than Vitest's 10s hook default, for a slow or busy machine.
export const TEST_DB_HOOK_TIMEOUT_MS = 60_000;

// Test files run side by side on one MongoDB (globalSetup.ts), so each gets a database of its own.
export async function connectTestDb() {
  await mongoose.connect(inject("testMongoUri"), { dbName: `test-${randomUUID()}` });
}

export async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

// Through the app's own function, so no open handle keeps Vitest from exiting.
export async function disconnectTestDb() {
  await disconnectDb();
}
