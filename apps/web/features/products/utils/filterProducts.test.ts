import { describe, expect, it } from "vitest";

import { filterProducts } from "./filterProducts";

const RED_SHOE = { name: "Red Shoe" };
const BLUE_SHOE = { name: "Blue shoe" };
const JUTE_BAG = { name: "Jute bag" };
const PRODUCTS = [RED_SHOE, BLUE_SHOE, JUTE_BAG];

describe("filterProducts", () => {
  it.each([
    ["part of a name", "sho", [RED_SHOE, BLUE_SHOE]],
    ["any letter case", "JUTE", [JUTE_BAG]],
    ["extra spaces around and between words", "  red   shoe ", [RED_SHOE]],
    ["no product", "sofa", []],
  ])("matches %s", (_label, query, expected) => {
    expect(filterProducts(PRODUCTS, query)).toEqual(expected);
  });

  it.each(["", "   "])("returns the same array, not a copy, for the empty query %j", (query) => {
    expect(filterProducts(PRODUCTS, query)).toBe(PRODUCTS);
  });

  it("returns an empty list when there are no products", () => {
    expect(filterProducts([], "shoe")).toEqual([]);
  });
});
