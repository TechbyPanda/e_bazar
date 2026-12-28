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
});
