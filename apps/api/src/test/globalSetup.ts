// Runs once per test run: one throwaway MongoDB for every test file, a single-node replica set like Docker's rs0,
// never the Docker database. One per file made them all start at the same moment and time out.
import { MongoMemoryReplSet } from "mongodb-memory-server";
import type { TestProject } from "vitest/node";

const LAUNCH_TIMEOUT_MS = 60_000;

declare module "vitest" {
  export interface ProvidedContext {
    testMongoUri: string;
  }
}

export default async function startMongo(project: TestProject) {
  const replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
    instanceOpts: [{ launchTimeout: LAUNCH_TIMEOUT_MS }],
  });
  project.provide("testMongoUri", replSet.getUri());

  return async () => {
    await replSet.stop();
  };
}
