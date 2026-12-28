import { afterEach, describe, expect, it, vi } from "vitest";

import { PRODUCTS_PAGE_SIZE } from "@/features/products/products.constants";
import {
  getProduct,
  getProductPage,
  PRODUCT_DETAIL_QUERY,
  PRODUCT_PAGE_QUERY,
  type ProductDetails,
  type ProductSummaryPage,
} from "@/features/products/products.service";

// Reads a cookie, which only exists inside a Next.js request.
vi.mock("@/lib/session", () => ({
  getAccessToken: async () => undefined,
  getWalkInId: async () => undefined,
}));

// API_URL is unset in tests, so the service uses the default base URL.
const GRAPHQL_URL = "http://localhost:4000/graphql";

const PRODUCT_PAGE: ProductSummaryPage = {
  items: [
    {
      id: "665f1c2e8b3a4d0012345678",
      name: "Steel water bottle",
      pricePaise: 44900,
      imageUrl: "https://picsum.photos/seed/bottle/400/400",
      stock: 12,
    },
  ],
  page: 2,
  limit: 12,
  total: 13,
  totalPages: 2,
};

const PRODUCT: ProductDetails = {
  id: "665f1c2e8b3a4d0012345678",
  name: "Steel water bottle",
  description: "1 litre, keeps drinks cold for 24 hours.",
  pricePaise: 44900,
  imageUrl: "https://picsum.photos/seed/bottle/400/400",
  stock: 12,
};

function stubFetch(answer: () => Promise<Response>) {
  const fetchMock = vi.fn(answer);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getProductPage", () => {
  it("posts the page query with the page and page size, without caching", async () => {
    const fetchMock = stubFetch(async () => Response.json({ data: { productPage: PRODUCT_PAGE } }));

    await getProductPage({ page: 2 });

    expect(fetchMock).toHaveBeenCalledWith(GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/graphql-response+json",
      },
      body: JSON.stringify({
        query: PRODUCT_PAGE_QUERY,
        variables: { page: 2, limit: PRODUCTS_PAGE_SIZE },
      }),
      cache: "no-store",
    });
  });

  it("sends the search when there is one", async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({ data: { productPage: PRODUCT_PAGE } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await getProductPage({ page: 1, search: "shoe" });

    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1].body));
    expect(body.variables).toEqual({ page: 1, limit: PRODUCTS_PAGE_SIZE, search: "shoe" });
  });

  it("asks only for the card's fields and the page numbers it needs", () => {
    expect(PRODUCT_PAGE_QUERY).toContain(
      "{ page limit total totalPages items { id name pricePaise imageUrl stock } }",
    );
  });

  it("returns the page the API sends", async () => {
    stubFetch(async () => Response.json({ data: { productPage: PRODUCT_PAGE } }));

    const productPage = await getProductPage({ page: 2 });

    expect(productPage).toEqual(PRODUCT_PAGE);
  });

  it("rejects when the API answers with a server error", async () => {
    stubFetch(async () => new Response(null, { status: 500 }));

    await expect(getProductPage({ page: 1 })).rejects.toThrow("status 500");
  });

  it("rejects when the response has GraphQL errors, even with status 200", async () => {
    stubFetch(async () =>
      Response.json({
        data: null,
        errors: [{ message: "Something went wrong", extensions: { code: "INTERNAL_ERROR" } }],
      }),
    );

    await expect(getProductPage({ page: 1 })).rejects.toThrow(
      "product page query failed: Something went wrong",
    );
  });

  it("rejects when the network is down", async () => {
    stubFetch(async () => {
      throw new TypeError("fetch failed");
    });

    await expect(getProductPage({ page: 1 })).rejects.toThrow("fetch failed");
  });
});

describe("getProduct", () => {
  it("posts the product query with the id, without caching", async () => {
    const fetchMock = stubFetch(async () => Response.json({ data: { product: PRODUCT } }));

    await getProduct(PRODUCT.id);

    expect(fetchMock).toHaveBeenCalledWith(GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/graphql-response+json",
      },
      body: JSON.stringify({ query: PRODUCT_DETAIL_QUERY, variables: { id: PRODUCT.id } }),
      cache: "no-store",
    });
  });

  it("asks for every field the detail page shows", () => {
    expect(PRODUCT_DETAIL_QUERY).toContain(
      "product(id: $id) { id name description pricePaise imageUrl stock }",
    );
  });

  it("returns the product the API sends", async () => {
    stubFetch(async () => Response.json({ data: { product: PRODUCT } }));

    const product = await getProduct(PRODUCT.id);

    expect(product).toEqual(PRODUCT);
  });

  it("returns null when no product has the id", async () => {
    stubFetch(async () => Response.json({ data: { product: null } }));

    const product = await getProduct("abc");

    expect(product).toBeNull();
  });

  it("rejects when the response has GraphQL errors", async () => {
    stubFetch(async () =>
      Response.json({ data: { product: null }, errors: [{ message: "Something went wrong" }] }),
    );

    await expect(getProduct(PRODUCT.id)).rejects.toThrow(
      "product query failed: Something went wrong",
    );
  });

  it("rejects when the API answers with a server error", async () => {
    stubFetch(async () => new Response(null, { status: 500 }));

    await expect(getProduct(PRODUCT.id)).rejects.toThrow("status 500");
  });
});
