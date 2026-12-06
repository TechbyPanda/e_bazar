import { Types } from "mongoose";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { ProductModel } from "./products.model.ts";
import { listProducts } from "./products.repository.ts";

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

describe("listProducts", () => {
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

  it("returns products newest first", async () => {
    await insertProducts([
      buildProduct({ name: "Oldest", createdAt: new Date("2026-01-01") }),
      buildProduct({ name: "Newest", createdAt: new Date("2026-01-03") }),
      buildProduct({ name: "Middle", createdAt: new Date("2026-01-02") }),
    ]);

    const products = await listProducts({ limit: 10 });

    expect(products.map((product) => product.name)).toEqual(["Newest", "Middle", "Oldest"]);
  });

  it("orders products with the same createdAt by id, highest first", async () => {
    const sameTime = new Date("2026-01-01");
    await insertProducts([
      buildProduct({
        _id: new Types.ObjectId("000000000000000000000002"),
        name: "Second",
        createdAt: sameTime,
      }),
      buildProduct({
        _id: new Types.ObjectId("000000000000000000000001"),
        name: "First",
        createdAt: sameTime,
      }),
      buildProduct({
        _id: new Types.ObjectId("000000000000000000000003"),
        name: "Third",
        createdAt: sameTime,
      }),
    ]);

    const products = await listProducts({ limit: 10 });

    expect(products.map((product) => product.name)).toEqual(["Third", "Second", "First"]);
  });

  it("returns at most limit products", async () => {
    await insertProducts([buildProduct(), buildProduct(), buildProduct()]);

    const products = await listProducts({ limit: 2 });

    expect(products).toHaveLength(2);
  });

  it("returns plain objects with id and the public fields only", async () => {
    const id = new Types.ObjectId();
    await insertProducts([buildProduct({ _id: id })]);

    const [product] = await listProducts({ limit: 10 });

    expect(product).toStrictEqual({
      id: id.toString(),
      name: "Terracotta planter",
      description: "Hand-thrown 8-inch pot.",
      pricePaise: 39_900,
      imageUrl: "https://picsum.photos/seed/planter/600/600",
      stock: 30,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
  });

  it("returns an empty list when there are no products", async () => {
    const products = await listProducts({ limit: 10 });

    expect(products).toEqual([]);
  });
});
