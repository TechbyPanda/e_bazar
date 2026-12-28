import { describe, expect, it } from "vitest";

import { ROUTES } from "@/constants/routes";
import { getPageHref } from "./getPageHref";

describe("getPageHref", () => {
  it.each([
    [ROUTES.home, 1, "/#products"],
    [ROUTES.home, 2, "/?page=2#products"],
    [ROUTES.products, 1, "/products"],
    [ROUTES.products, 2, "/products?page=2"],
  ])("links from %s to page %i as %s", (basePath, page, expected) => {
    expect(getPageHref(page, basePath)).toBe(expected);
  });

  it.each([
    ["shoe", "/products?q=shoe&page=2"],
    ["red & blue", "/products?q=red+%26+blue&page=2"],
    ["50%", "/products?q=50%25&page=2"],
    ["#1", "/products?q=%231&page=2"],
    ["a+b", "/products?q=a%2Bb&page=2"],
  ])("keeps the search %s, encoded so it reads back the same", (search, expected) => {
    const href = getPageHref(2, ROUTES.products, { q: search });

    expect(href).toBe(expected);
    expect(new URL(href, "http://localhost").searchParams.get("q")).toBe(search);
  });

  it("has no page for the first page of a search", () => {
    expect(getPageHref(1, ROUTES.products, { q: "shoe" })).toBe("/products?q=shoe");
  });
});
