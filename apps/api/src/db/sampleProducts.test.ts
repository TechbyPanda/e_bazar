import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SAMPLE_PRODUCTS } from "./sampleProducts.ts";

const WEB_PUBLIC = new URL("../../../web/public", import.meta.url);

describe("SAMPLE_PRODUCTS", () => {
  it.each(SAMPLE_PRODUCTS)("$name has its photo in the web app", ({ imageUrl }) => {
    expect(existsSync(new URL(`.${imageUrl}`, `${WEB_PUBLIC.href}/`))).toBe(true);
  });

  it("uses every name and photo once", () => {
    expect(new Set(SAMPLE_PRODUCTS.map(({ name }) => name)).size).toBe(SAMPLE_PRODUCTS.length);
    expect(new Set(SAMPLE_PRODUCTS.map(({ imageUrl }) => imageUrl)).size).toBe(
      SAMPLE_PRODUCTS.length,
    );
  });
});
