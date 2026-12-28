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
import { countProducts, listProducts } from "./products.repository.ts";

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

describe("products repository", () => {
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

  describe("search", () => {
    const NAMES = ["Red Shoe", "Blue shoe rack", "Jute bag", "a.* poster", "Mug (large)"];

    async function searchNames(search?: string) {
      const products = await listProducts({ limit: 10, search });
      return products.map((product) => product.name).sort();
    }

    it.each([
      ["any letter case", "SHOE", ["Blue shoe rack", "Red Shoe"]],
      ["part of a word", "ju", ["Jute bag"]],
      ["a.* as plain text", "a.*", ["a.* poster"]],
      ["( as plain text", "(", ["Mug (large)"]],
      ["nothing for an unknown name", "sofa", []],
    ])("matches %s, and counts the same products", async (_label, search, expected) => {
      await insertProducts(NAMES.map((name) => buildProduct({ name })));

      expect(await searchNames(search)).toEqual(expected);
      expect(await countProducts({ search })).toBe(expected.length);
    });

    it("lists and counts every product without a search", async () => {
      await insertProducts(NAMES.map((name) => buildProduct({ name })));

      expect(await searchNames()).toHaveLength(NAMES.length);
      expect(await countProducts()).toBe(NAMES.length);
    });

    it("pages through the matches only, newest first", async () => {
      await insertProducts([
        buildProduct({ name: "Old shoe", createdAt: new Date("2026-01-01") }),
        buildProduct({ name: "Bag", createdAt: new Date("2026-01-02") }),
        buildProduct({ name: "New shoe", createdAt: new Date("2026-01-03") }),
      ]);

      const secondPage = await listProducts({ skip: 1, limit: 1, search: "shoe" });

      expect(secondPage.map((product) => product.name)).toEqual(["Old shoe"]);
    });
  });
});
