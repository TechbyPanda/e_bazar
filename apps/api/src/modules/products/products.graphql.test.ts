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

// Real repository by default; some tests make it throw to check the masked error.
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

function postQuery(query: string, variables?: Record<string, unknown>) {
  return request(app).post("/graphql").send({ query, variables });
}

const LIMIT_ERROR = {
  message: "limit must be a whole number between 1 and 50",
  path: ["products"],
  extensions: { code: "VALIDATION_ERROR" },
};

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

describe("POST /graphql products", () => {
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

  it("returns Something went wrong without the real error when reading products fails", async () => {
    const failure = new Error("connection reset by secret-host:27017");
    vi.mocked(productsRepository.listProducts).mockRejectedValueOnce(failure);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await postQuery("{ products { id } }");

    expect(response.status).toBe(200);
    expect(response.body.data).toBeNull();
    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0]).toMatchObject({
      message: "Something went wrong",
      path: ["products"],
      extensions: { code: "INTERNAL_ERROR" },
    });
    expect(JSON.stringify(response.body)).not.toContain("secret-host");
    expect(consoleError).toHaveBeenCalledWith(failure);
  });

  describe("limit", () => {
    it("returns the limit newest products", async () => {
      await insertProducts([
        buildProduct({ name: "Oldest", createdAt: new Date("2026-01-01T00:00:00.000Z") }),
        buildProduct({ name: "Middle", createdAt: new Date("2026-01-02T00:00:00.000Z") }),
        buildProduct({ name: "Newest", createdAt: new Date("2026-01-03T00:00:00.000Z") }),
      ]);

      const response = await postQuery("{ products(limit: 2) { name } }");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        data: { products: [{ name: "Newest" }, { name: "Middle" }] },
      });
    });

    it("takes limit from variables", async () => {
      await insertProducts(Array.from({ length: 3 }, () => buildProduct()));

      const response = await postQuery(
        "query Products($limit: Int) { products(limit: $limit) { id } }",
        { limit: 1 },
      );

      expect(response.status).toBe(200);
      expect(response.body.data.products).toHaveLength(1);
    });

    it.each([0, 51])("returns a VALIDATION_ERROR and no data for limit %i", async (limit) => {
      const response = await postQuery(`{ products(limit: ${limit}) { id } }`);

      expect(response.status).toBe(200);
      expect(response.body.data).toBeNull();
      expect(response.body.errors).toHaveLength(1);
      expect(response.body.errors[0]).toMatchObject(LIMIT_ERROR);
    });

    it("does not read products when limit is invalid", async () => {
      await postQuery("{ products(limit: 0) { id } }");

      expect(productsRepository.listProducts).not.toHaveBeenCalled();
    });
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

describe("POST /graphql productPage", () => {
  const PAGE_QUERY =
    "query Page($page: Int, $limit: Int) { productPage(page: $page, limit: $limit) { items { name } page limit total totalPages } }";

  it("returns the requested page with the totals", async () => {
    await insertProducts(buildNumberedProducts(25));

    const response = await postQuery(PAGE_QUERY, { page: 2, limit: 12 });

    expect(response.status).toBe(200);
    expect(response.body.errors).toBeUndefined();
    const productPage = response.body.data.productPage;
    expect(productPage.items).toHaveLength(12);
    expect(productPage.items[0].name).toBe("Product 13");
    expect(productPage.items[11].name).toBe("Product 2");
    expect(productPage).toMatchObject({ page: 2, limit: 12, total: 25, totalPages: 3 });
  });

  it("returns the first page of 20 when no arguments are given", async () => {
    await insertProducts(buildNumberedProducts(21));

    const response = await postQuery(
      "{ productPage { items { id } page limit total totalPages } }",
    );

    expect(response.status).toBe(200);
    expect(response.body.data.productPage.items).toHaveLength(20);
    expect(response.body.data.productPage).toMatchObject({
      page: 1,
      limit: 20,
      total: 21,
      totalPages: 2,
    });
  });

  describe("search", () => {
    const SEARCH_QUERY =
      "query Search($search: String, $limit: Int) { productPage(search: $search, limit: $limit) { items { name } total totalPages } }";

    it("returns only the matching products, with totals that describe them", async () => {
      await insertProducts([
        ...buildNumberedProducts(3),
        buildProduct({ name: "Red Shoe" }),
        buildProduct({ name: "Blue shoe" }),
      ]);

      const response = await postQuery(SEARCH_QUERY, { search: " shoe ", limit: 1 });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.productPage.items).toHaveLength(1);
      expect(response.body.data.productPage.items[0].name).toMatch(/shoe/i);
      expect(response.body.data.productPage).toMatchObject({ total: 2, totalPages: 2 });
    });

    it.each([undefined, null, ""])("returns every product when search is %j", async (search) => {
      await insertProducts(buildNumberedProducts(3));

      const response = await postQuery(SEARCH_QUERY, { search });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.productPage.total).toBe(3);
    });

    it("returns a VALIDATION_ERROR for a search that is too long", async () => {
      const response = await postQuery(SEARCH_QUERY, { search: "a".repeat(101) });

      expect(response.body.data).toBeNull();
      expect(response.body.errors[0]).toMatchObject({
        message: "search must be text of at most 100 characters",
        path: ["productPage"],
        extensions: { code: "VALIDATION_ERROR" },
      });
    });
  });

  it("returns a VALIDATION_ERROR and no data for page 0", async () => {
    const response = await postQuery(PAGE_QUERY, { page: 0 });

    expect(response.status).toBe(200);
    expect(response.body.data).toBeNull();
    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0]).toMatchObject({
      message: "page must be a whole number of 1 or more",
      path: ["productPage"],
      extensions: { code: "VALIDATION_ERROR" },
    });
  });
});

describe("POST /graphql product", () => {
  const PRODUCT_QUERY =
    "query Product($id: ID!) { product(id: $id) { id name description pricePaise imageUrl stock createdAt } }";

  it("returns the product with the id", async () => {
    const id = new Types.ObjectId();
    await insertProducts([buildProduct({ _id: id })]);

    const response = await postQuery(PRODUCT_QUERY, { id: id.toString() });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: {
        product: {
          id: id.toString(),
          name: "Terracotta planter",
          description: "Hand-thrown 8-inch pot.",
          pricePaise: 39_900,
          imageUrl: "https://picsum.photos/seed/planter/600/600",
          stock: 30,
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      },
    });
  });

  it.each([
    ["an unknown id", new Types.ObjectId().toString()],
    ["a malformed id", "abc"],
  ])("returns null and no errors for %s", async (_label, id) => {
    await insertProducts([buildProduct()]);

    const response = await postQuery(PRODUCT_QUERY, { id });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { product: null } });
  });

  it("returns Something went wrong without the real error when reading the product fails", async () => {
    const failure = new Error("connection reset by secret-host:27017");
    vi.mocked(productsRepository.findProductById).mockRejectedValueOnce(failure);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await postQuery(PRODUCT_QUERY, { id: new Types.ObjectId().toString() });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ product: null });
    expect(response.body.errors[0]).toMatchObject({
      message: "Something went wrong",
      path: ["product"],
      extensions: { code: "INTERNAL_ERROR" },
    });
    expect(JSON.stringify(response.body)).not.toContain("secret-host");
    expect(consoleError).toHaveBeenCalledWith(failure);
  });
});

describe("GraphQL schema", () => {
  it("marks products as deprecated in favour of productPage", async () => {
    const response = await postQuery(
      '{ __type(name: "Query") { fields(includeDeprecated: true) { name isDeprecated deprecationReason } } }',
    );

    expect(response.status).toBe(200);
    expect(response.body.data.__type.fields).toContainEqual({
      name: "products",
      isDeprecated: true,
      deprecationReason: "Use productPage.",
    });
  });
});
