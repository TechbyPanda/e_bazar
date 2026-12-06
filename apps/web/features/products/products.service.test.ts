import type { Product } from "@repo/shared";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getProducts } from "@/features/products/products.service";

// API_URL is unset in tests, so the service uses the default base URL.
const PRODUCTS_URL = "http://localhost:4000/api/v1/products";

const PRODUCT: Product = {
  id: "665f1c2e8b3a4d0012345678",
  name: "Steel water bottle",
  description: "1 litre, keeps drinks cold for 24 hours.",
  pricePaise: 44900,
  imageUrl: "https://picsum.photos/seed/bottle/400/400",
  stock: 12,
  createdAt: "2026-12-01T10:00:00.000Z",
};

function stubFetch(answer: () => Promise<Response>) {
  const fetchMock = vi.fn(answer);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getProducts", () => {
  it("calls the products endpoint without caching", async () => {
    const fetchMock = stubFetch(async () => Response.json({ items: [] }));

    await getProducts();

    expect(fetchMock).toHaveBeenCalledWith(PRODUCTS_URL, { cache: "no-store" });
  });

  it("returns the items the API sends", async () => {
    stubFetch(async () => Response.json({ items: [PRODUCT] }));

    const products = await getProducts();

    expect(products).toEqual([PRODUCT]);
  });

  it("rejects when the API answers with a server error", async () => {
    stubFetch(async () => new Response(null, { status: 500 }));

    await expect(getProducts()).rejects.toThrow("status 500");
  });

  it("rejects when the network is down", async () => {
    stubFetch(async () => {
      throw new TypeError("fetch failed");
    });

    await expect(getProducts()).rejects.toThrow("fetch failed");
  });
});
