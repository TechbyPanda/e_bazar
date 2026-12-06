import { Types } from "mongoose";
import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { app } from "../../app.ts";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { ProductModel } from "./products.model.ts";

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

function postQuery(query: string) {
  return request(app).post("/graphql").send({ query });
}

describe("POST /graphql products", () => {
  beforeAll(async () => {
    await startTestDb();
    await connectTestDb();
  }, TEST_DB_HOOK_TIMEOUT_MS);

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await stopTestDb();
  });

  it("returns the products newest first with every field asked for", async () => {
    const id = new Types.ObjectId();
    await insertProducts([
      buildProduct({ name: "Older", createdAt: new Date("2026-01-01T00:00:00.000Z") }),
      buildProduct({ _id: id, createdAt: new Date("2026-01-02T00:00:00.000Z") }),
    ]);

    const response = await postQuery(
      "{ products { id name description pricePaise imageUrl stock createdAt } }",
    );

    expect(response.status).toBe(200);
    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.products).toHaveLength(2);
    expect(response.body.data.products[0]).toEqual({
      id: id.toString(),
      name: "Terracotta planter",
      description: "Hand-thrown 8-inch pot.",
      pricePaise: 39_900,
      imageUrl: "https://picsum.photos/seed/planter/600/600",
      stock: 30,
      createdAt: "2026-01-02T00:00:00.000Z",
    });
    expect(response.body.data.products[1].name).toBe("Older");
  });

  it("returns only the fields asked for", async () => {
    await insertProducts([buildProduct()]);

    const response = await postQuery("{ products { name pricePaise } }");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: { products: [{ name: "Terracotta planter", pricePaise: 39_900 }] },
    });
  });

  it("returns at most 20 products", async () => {
    await insertProducts(Array.from({ length: 21 }, () => buildProduct()));

    const response = await postQuery("{ products { id } }");

    expect(response.status).toBe(200);
    expect(response.body.data.products).toHaveLength(20);
  });

  describe("a field that doesn't exist", () => {
    const query = "{ products { colour } }";

    // GraphQL over HTTP: clients that accept the newer media type get 400 for a query that can't run.
    it("returns 400 with an error naming the field for application/graphql-response+json", async () => {
      const response = await postQuery(query).set("Accept", "application/graphql-response+json");

      expect(response.status).toBe(400);
      expect(response.body.data).toBeUndefined();
      expect(response.body.errors).toHaveLength(1);
      expect(response.body.errors[0].message).toContain('"colour"');
    });

    // ...while plain application/json clients get 200, so older clients still read the errors array.
    it("returns 200 with an error naming the field for application/json", async () => {
      const response = await postQuery(query).set("Accept", "application/json");

      expect(response.status).toBe(200);
      expect(response.body.data).toBeUndefined();
      expect(response.body.errors).toHaveLength(1);
      expect(response.body.errors[0].message).toContain('"colour"');
    });
  });
});
