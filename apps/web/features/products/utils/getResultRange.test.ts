import { describe, expect, it } from "vitest";

import { getResultRange } from "./getResultRange";

describe("getResultRange", () => {
  it.each([
    ["the first page", { page: 1, pageSize: 12, total: 40 }, { start: 1, end: 12 }],
    ["a middle page", { page: 2, pageSize: 12, total: 40 }, { start: 13, end: 24 }],
    ["a partly filled last page", { page: 4, pageSize: 12, total: 40 }, { start: 37, end: 40 }],
    ["an exactly full last page", { page: 2, pageSize: 12, total: 24 }, { start: 13, end: 24 }],
    ["a single product", { page: 1, pageSize: 12, total: 1 }, { start: 1, end: 1 }],
    ["no products", { page: 1, pageSize: 12, total: 0 }, { start: 0, end: 0 }],
    ["a page past the end", { page: 5, pageSize: 12, total: 40 }, { start: 0, end: 0 }],
  ])("gives the positions shown on %s", (_label, input, expected) => {
    expect(getResultRange(input)).toEqual(expected);
  });
});
