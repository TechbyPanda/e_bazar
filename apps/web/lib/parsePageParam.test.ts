import { describe, expect, it } from "vitest";

import { FIRST_PAGE, MAX_PAGE } from "@/features/products/products.constants";
import { parsePageParam } from "@/features/products/utils/parsePageParam";

describe("parsePageParam", () => {
  it("reads a whole page number", () => {
    expect(parsePageParam("2")).toBe(2);
  });

  it("uses the first page when there is no page", () => {
    expect(parsePageParam(undefined)).toBe(FIRST_PAGE);
  });

  it.each(["abc", "0", "1.5", "-2", "", " 2", "2abc"])("uses the first page for %j", (value) => {
    expect(parsePageParam(value)).toBe(FIRST_PAGE);
  });

  it("uses the first page when page appears more than once", () => {
    expect(parsePageParam(["2", "3"])).toBe(FIRST_PAGE);
  });

  it("uses the first page for a number the API can't take", () => {
    expect(parsePageParam(String(MAX_PAGE + 1))).toBe(FIRST_PAGE);
  });

  it("keeps the largest page number the API can take", () => {
    expect(parsePageParam(String(MAX_PAGE))).toBe(MAX_PAGE);
  });
});
