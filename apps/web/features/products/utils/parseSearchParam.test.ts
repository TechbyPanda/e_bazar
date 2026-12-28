import { describe, expect, it } from "vitest";

import { SEARCH_MAX_LENGTH } from "@/features/products/products.constants";
import { parseSearchParam } from "./parseSearchParam";

describe("parseSearchParam", () => {
  it.each([
    ["a search", "shoe", "shoe"],
    ["spaces around it", "  red shoe ", "red shoe"],
    ["symbols", "50% & (a+b)", "50% & (a+b)"],
    ["nothing", undefined, undefined],
    ["an empty value", "", undefined],
    ["only spaces", "   ", undefined],
    ["a null character, which the API rejects", "sh\0oe", "shoe"],
    ["a repeated q", ["shoe", "bag"], undefined],
  ])("reads %s", (_label, value, expected) => {
    expect(parseSearchParam(value)).toBe(expected);
  });

  it("cuts a search longer than the API accepts", () => {
    expect(parseSearchParam("a".repeat(SEARCH_MAX_LENGTH + 1))).toBe("a".repeat(SEARCH_MAX_LENGTH));
  });
});
