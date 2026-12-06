import { Types } from "mongoose";
import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { app } from "../../app.ts";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { ProductModel } from "./products.model.ts";
import * as productsRepository from "./products.repository.ts";

// Real repository by default; one test makes it throw to check the 500 response.
vi.mock("./products.repository.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./products.repository.ts")>();
  return { ...actual, listProducts: vi.fn(actual.listProducts) };
});

const buildProduct = (overrides: Record<string, unknown> = {}) => ({
  name: "Terracotta planter",
  description: "Hand-thrown 8-inch pot.",
  pricePaise: 39_900,
  imageUrl: "https://picsum.photos/seed/planter/600/600",
  stock: 30,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  ...overrides,
});

// timestamps: false keeps the createdAt each test sets, so the order is under the test's control.
async function insertProducts(products: Record<string, unknown>[]) {
  await ProductModel.create(products, { timestamps: false });
}

describe("GET /api/v1/products", () => {
  beforeAll(async () => {
    await startTestDb();
    await connectTestDb();
  }, TEST_DB_HOOK_TIMEOUT_MS);

  afterEach(async () => {
    await clearTestDb();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await stopTestDb();
  });

  it("returns 200 with the products, newest first", async () => {
    const id = new Types.ObjectId();
    await insertProducts([
      buildProduct({ name: "Older", createdAt: new Date("2026-01-01T00:00:00.000Z") }),
      buildProduct({ _id: id, createdAt: new Date("2026-01-02T00:00:00.000Z") }),
    ]);

    const response = await request(app).get("/api/v1/products");

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.items[0]).toEqual({
      id: id.toString(),
      name: "Terracotta planter",
      description: "Hand-thrown 8-inch pot.",
      pricePaise: 39_900,
      imageUrl: "https://picsum.photos/seed/planter/600/600",
      stock: 30,
      createdAt: "2026-01-02T00:00:00.000Z",
    });
    expect(response.body.items[1].name).toBe("Older");
  });

  it("returns 200 with an empty list when there are no products", async () => {
    const response = await request(app).get("/api/v1/products");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ items: [] });
  });

  it("returns 500 INTERNAL_ERROR without the real error when reading products fails", async () => {
    const failure = new Error("connection reset by secret-host:27017");
    vi.mocked(productsRepository.listProducts).mockRejectedValueOnce(failure);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app).get("/api/v1/products");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Something went wrong", details: [] },
    });
    expect(JSON.stringify(response.body)).not.toContain("secret-host");
    expect(consoleError).toHaveBeenCalledWith(failure);
  });

  describe("limit", () => {
    it("returns at most 20 products when no limit is given", async () => {
      await insertProducts(Array.from({ length: 21 }, () => buildProduct()));

      const response = await request(app).get("/api/v1/products");

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(20);
    });

    it("returns at most limit products", async () => {
      await insertProducts(Array.from({ length: 6 }, () => buildProduct()));

      const response = await request(app).get("/api/v1/products?limit=5");

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(5);
    });

    it.each(["limit=0", "limit=51", "limit=abc", "limit=2.5", "limit=", "limit=1&limit=2"])(
      "returns 400 VALIDATION_ERROR naming limit for ?%s",
      async (query) => {
        const response = await request(app).get(`/api/v1/products?${query}`);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid query",
            details: [{ field: "limit", message: "must be a whole number between 1 and 50" }],
          },
        });
      },
    );

    it("returns 400 VALIDATION_ERROR naming each unknown query parameter", async () => {
      const response = await request(app).get("/api/v1/products?foo=1&sort=price");

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid query",
          details: [
            { field: "foo", message: "Unknown query parameter" },
            { field: "sort", message: "Unknown query parameter" },
          ],
        },
      });
    });

    it("does not read products when the query is invalid", async () => {
      await request(app).get("/api/v1/products?limit=abc");

      expect(productsRepository.listProducts).not.toHaveBeenCalled();
    });
  });
});
