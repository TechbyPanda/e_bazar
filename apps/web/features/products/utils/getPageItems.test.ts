import { describe, expect, it } from "vitest";

import { ELLIPSIS, getPageItems } from "@/features/products/utils/getPageItems";

describe("getPageItems", () => {
  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [2, 3, [1, 2, 3]],
    [5, 12, [1, ELLIPSIS, 4, 5, 6, ELLIPSIS, 12]],
    [12, 12, [1, ELLIPSIS, 11, 12]],
    [1, 12, [1, 2, ELLIPSIS, 12]],
  ])("page %i of %i → %j", (current, total, expected) => {
    expect(getPageItems(current, total)).toEqual(expected);
  });

  it("shows a single hidden page as its number instead of an ellipsis", () => {
    expect(getPageItems(4, 12)).toEqual([1, 2, 3, 4, 5, ELLIPSIS, 12]);
  });

  it("returns nothing when there are no pages", () => {
    expect(getPageItems(1, 0)).toEqual([]);
  });
});
