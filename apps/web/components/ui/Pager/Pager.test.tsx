// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ROUTES } from "@/constants/routes";
import { PAGER_LABELS } from "@/features/products/products.constants";
import { Pager } from "./Pager";

function linkHref(name: string) {
  return screen.getByRole("link", { name }).getAttribute("href");
}

describe("Pager", () => {
  it("links to every page and the previous and next pages", () => {
    render(<Pager page={2} totalPages={3} basePath={ROUTES.home} />);

    expect(linkHref(PAGER_LABELS.previous)).toBe("/#products");
    expect(linkHref("Page 1")).toBe("/#products");
    expect(linkHref("Page 3")).toBe("/?page=3#products");
    expect(linkHref(PAGER_LABELS.next)).toBe("/?page=3#products");
  });

  it("keeps links on the products page", () => {
    render(<Pager page={2} totalPages={3} basePath={ROUTES.products} />);

    expect(linkHref(PAGER_LABELS.previous)).toBe("/products");
    expect(linkHref("Page 1")).toBe("/products");
    expect(linkHref("Page 3")).toBe("/products?page=3");
    expect(linkHref(PAGER_LABELS.next)).toBe("/products?page=3");
  });

  it("keeps the search in every link", () => {
    render(
      <Pager page={2} totalPages={3} basePath={ROUTES.products} query={{ q: "red & blue" }} />,
    );

    expect(linkHref(PAGER_LABELS.previous)).toBe("/products?q=red+%26+blue");
    expect(linkHref("Page 1")).toBe("/products?q=red+%26+blue");
    expect(linkHref("Page 3")).toBe("/products?q=red+%26+blue&page=3");
    expect(linkHref(PAGER_LABELS.next)).toBe("/products?q=red+%26+blue&page=3");
  });

  it("marks the current page as text, not a link", () => {
    render(<Pager page={2} totalPages={3} basePath={ROUTES.home} />);

    expect(screen.getByText("2").getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("link", { name: "Page 2" })).toBeNull();
  });

  it("has no Previous link on the first page", () => {
    render(<Pager page={1} totalPages={3} basePath={ROUTES.home} />);

    expect(screen.queryByRole("link", { name: PAGER_LABELS.previous })).toBeNull();
    expect(linkHref(PAGER_LABELS.next)).toBe("/?page=2#products");
  });

  it("has no Next link on the last page", () => {
    render(<Pager page={3} totalPages={3} basePath={ROUTES.home} />);

    expect(screen.queryByRole("link", { name: PAGER_LABELS.next })).toBeNull();
    expect(linkHref(PAGER_LABELS.previous)).toBe("/?page=2#products");
  });

  it("is a navigation landmark named Pagination", () => {
    render(<Pager page={1} totalPages={2} basePath={ROUTES.home} />);

    expect(screen.getByRole("navigation", { name: PAGER_LABELS.navigation })).toBeDefined();
  });

  it.each([1, 0])("renders nothing when there are %i pages", (totalPages) => {
    const { container } = render(<Pager page={1} totalPages={totalPages} basePath={ROUTES.home} />);

    expect(container.innerHTML).toBe("");
  });
});
