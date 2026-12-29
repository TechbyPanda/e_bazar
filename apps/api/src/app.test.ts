import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./app.ts";

// App-wide error responses (M4). No database needed: all of these fail before any route runs.
describe("app error responses", () => {
  it("returns 404 NOT_FOUND for a route that does not exist", async () => {
    const response = await request(app).get("/nope");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "Route GET /nope not found", details: [] },
    });
  });

  it("returns 400 INVALID_JSON when the body is not valid JSON", async () => {
    const response = await request(app)
      .post("/health")
      .set("Content-Type", "application/json")
      .send("{bad");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: { code: "INVALID_JSON", message: "Request body is not valid JSON", details: [] },
    });
  });

  it("returns 400 for an address that can't be read", async () => {
    const response = await request(app).get("/api/v1/products/%zz");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 415 for a body in a character set it can't read", async () => {
    const response = await request(app)
      .post("/health")
      .set("Content-Type", "application/json; charset=nonsense")
      .send("{}");

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 413 PAYLOAD_TOO_LARGE when the body is over 100 KB", async () => {
    const overLimitBody = { text: "a".repeat(101 * 1024) };

    const response = await request(app).post("/health").send(overLimitBody);

    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large", details: [] },
    });
  });
});
