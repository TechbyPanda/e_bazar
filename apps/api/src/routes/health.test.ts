import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { connectTestDb, startTestDb, stopTestDb, TEST_DB_HOOK_TIMEOUT_MS } from "../test/testDb.ts";

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("GET /ready", () => {
  beforeAll(async () => {
    await startTestDb();
  }, TEST_DB_HOOK_TIMEOUT_MS);

  afterAll(async () => {
    await stopTestDb();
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
    await connectTestDb();

    const response = await request(app).get("/ready");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ready" });
  });
});
