import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { disconnectDb } from "../config/db.ts";

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("GET /ready", () => {
  // Throwaway single-node replica set (like Docker's rs0); never the Docker database.
  let replSet: MongoMemoryReplSet;

  // Starting mongod takes a few seconds, more than Vitest's 10s hook default on a slow machine.
  beforeAll(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  }, 60_000);

  afterAll(async () => {
    // Disconnect first so no open handle keeps Vitest from exiting.
    await disconnectDb();
    await replSet.stop();
  });

  // Runs before the connect below: tests in a file run in order.
  it("returns 503 NOT_READY when the database is not connected", async () => {
    const response = await request(app).get("/ready");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      error: { code: "NOT_READY", message: "Database is not reachable", details: [] },
    });
  });

  it("returns 200 with status ready when the database is connected", async () => {
    await mongoose.connect(replSet.getUri());

    const response = await request(app).get("/ready");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ready" });
  });
});
