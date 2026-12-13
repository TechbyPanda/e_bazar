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

// Real repository by default; some tests make it throw to check the 500 response.
vi.mock("./products.repository.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./products.repository.ts")>();
  return {
    ...actual,
    listProducts: vi.fn(actual.listProducts),
    findProductById: vi.fn(actual.findProductById),
  };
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

// "Product 1" (oldest) … "Product <count>" (newest), one minute apart, so each page's names are known.
function buildNumberedProducts(count: number) {
  return Array.from({ length: count }, (_, index) =>
    buildProduct({
      name: `Product ${index + 1}`,
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)),
    }),
  );
}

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

describe("GET /api/v1/products", () => {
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

  it("returns 200 with an empty list and zero totals when there are no products", async () => {
    const response = await request(app).get("/api/v1/products");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ items: [], page: 1, limit: 20, total: 0, totalPages: 0 });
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

  describe("page", () => {
    it("returns the requested page with the totals", async () => {
      await insertProducts(buildNumberedProducts(25));

      const response = await request(app).get("/api/v1/products?page=2&limit=12");

      expect(response.status).toBe(200);
      expect(response.body.items).toHaveLength(12);
      expect(response.body.items[0].name).toBe("Product 13");
      expect(response.body.items[11].name).toBe("Product 2");
      expect(response.body).toMatchObject({ page: 2, limit: 12, total: 25, totalPages: 3 });
    });

    it("returns the first page when no page is given", async () => {
      await insertProducts(buildNumberedProducts(3));

      const response = await request(app).get("/api/v1/products?limit=2");

      expect(response.status).toBe(200);
      expect(response.body.items.map((item: { name: string }) => item.name)).toEqual([
        "Product 3",
        "Product 2",
      ]);
      expect(response.body).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    });

    it("returns no items but the real totals for a page past the end", async () => {
      await insertProducts(buildNumberedProducts(3));

      const response = await request(app).get("/api/v1/products?page=5&limit=2");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ items: [], page: 5, limit: 2, total: 3, totalPages: 2 });
    });

    it.each(["page=0", "page=abc", "page=1.5", "page="])(
      "returns 400 VALIDATION_ERROR naming page for ?%s",
      async (query) => {
        const response = await request(app).get(`/api/v1/products?${query}`);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid query",
            details: [{ field: "page", message: "must be a whole number of 1 or more" }],
          },
        });
      },
    );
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

describe("GET /api/v1/products/:id", () => {
  it("returns 200 with the product", async () => {
    const id = new Types.ObjectId();
    await insertProducts([buildProduct({ _id: id })]);

    const response = await request(app).get(`/api/v1/products/${id.toString()}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: id.toString(),
      name: "Terracotta planter",
      description: "Hand-thrown 8-inch pot.",
      pricePaise: 39_900,
      imageUrl: "https://picsum.photos/seed/planter/600/600",
      stock: 30,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
  });

  it("returns 404 NOT_FOUND when no product has the id", async () => {
    await insertProducts([buildProduct()]);
    const unknownId = new Types.ObjectId().toString();

    const response = await request(app).get(`/api/v1/products/${unknownId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "Product not found", details: [] },
    });
  });

  it.each(["abc", "6b14f2fc1d089792e64bc89", "6b14f2fc1d089792e64bc89z", "123456789012"])(
    "returns 400 VALIDATION_ERROR naming id for %s",
    async (id) => {
      const response = await request(app).get(`/api/v1/products/${id}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid path parameters",
          details: [{ field: "id", message: "must be a valid product id" }],
        },
      });
    },
  );

  it("returns 500 INTERNAL_ERROR without the real error when reading the product fails", async () => {
    const failure = new Error("connection reset by secret-host:27017");
    vi.mocked(productsRepository.findProductById).mockRejectedValueOnce(failure);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app).get(`/api/v1/products/${new Types.ObjectId().toString()}`);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Something went wrong", details: [] },
    });
    expect(JSON.stringify(response.body)).not.toContain("secret-host");
    expect(consoleError).toHaveBeenCalledWith(failure);
  });
});
