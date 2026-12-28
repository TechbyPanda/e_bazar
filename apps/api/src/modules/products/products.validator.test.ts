import { describe, expect, it } from "vitest";
import { SEARCH_MAX_LENGTH } from "./products.constants.ts";
import { listProductsQuerySchema, searchProductsQuerySchema } from "./products.validator.ts";

function parseSearch(input: Record<string, unknown>) {
  return searchProductsQuerySchema.parse(input).search;
}

function searchError(search: unknown) {
  const result = searchProductsQuerySchema.safeParse({ search });
  return result.error?.issues[0];
}

describe("searchProductsQuerySchema", () => {
  it("trims the search", () => {
    expect(parseSearch({ search: "  shoe " })).toBe("shoe");
  });

  it.each([
    ["absent", {}],
    ["null", { search: null }],
    ["empty", { search: "" }],
    ["only spaces", { search: "   " }],
  ])("means no search when it is %s", (_label, input) => {
    expect(parseSearch(input)).toBeUndefined();
  });

  it("accepts the longest search allowed", () => {
    const longest = "a".repeat(SEARCH_MAX_LENGTH);

    expect(parseSearch({ search: longest })).toBe(longest);
  });

  it("rejects a longer search with a clear message", () => {
    expect(searchError("a".repeat(SEARCH_MAX_LENGTH + 1))).toMatchObject({
      path: ["search"],
      message: "must be text of at most 100 characters",
    });
  });

  it.each([42, ["shoe"], { $gt: "" }])("rejects %j, which is not text", (search) => {
    expect(searchError(search)).toMatchObject({
      path: ["search"],
      message: "must be text of at most 100 characters",
    });
  });

  it("rejects a null character, which MongoDB can't search for", () => {
    expect(searchError("a\0b")).toMatchObject({
      path: ["search"],
      message: "must not contain null characters",
    });
  });

  it("keeps the page and limit rules and rejects unknown keys", () => {
    expect(searchProductsQuerySchema.parse({})).toMatchObject({ page: 1, limit: 20 });
    expect(searchProductsQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(searchProductsQuerySchema.safeParse({ colour: "red" }).success).toBe(false);
  });
});

describe("listProductsQuerySchema", () => {
  it("still rejects search, which is GraphQL only", () => {
    expect(listProductsQuerySchema.safeParse({ search: "shoe" }).success).toBe(false);
  });
});
