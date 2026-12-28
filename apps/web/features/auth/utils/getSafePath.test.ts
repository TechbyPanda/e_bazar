import { describe, expect, it } from "vitest";
import { getSafePath } from "@/features/auth/utils/getSafePath";

describe("getSafePath", () => {
  it.each(["/cart", "/products?q=shoe&page=2", "/"])("keeps %s", (path) => {
    expect(getSafePath(path)).toBe(path);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
    "cart",
    "",
    undefined,
    null,
    ["/cart", "/checkout"],
  ])("sends %j to the home page", (next) => {
    expect(getSafePath(next)).toBe("/");
  });
});
