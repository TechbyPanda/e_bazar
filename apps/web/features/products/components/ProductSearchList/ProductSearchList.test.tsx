// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { SEARCH_LABELS } from "@/features/products/products.constants";
import { ProductSearchList } from "./ProductSearchList";

const buildProduct = (id: string, name: string) => ({
  id,
  name,
  pricePaise: 44900,
  imageUrl: "https://picsum.photos/seed/shoe/400/400",
  stock: 5,
});

const PRODUCTS = [
  buildProduct("1", "Red shoe"),
  buildProduct("2", "Blue shoe"),
  buildProduct("3", "Jute bag"),
];

function shownNames() {
  return screen.queryAllByRole("heading").map((heading) => heading.textContent);
}

describe("ProductSearchList", () => {
  it("shows every product before a search", () => {
    render(<ProductSearchList products={PRODUCTS} />);

    expect(shownNames()).toEqual(["Red shoe", "Blue shoe", "Jute bag"]);
  });

  it("shows only products whose name matches what is typed", async () => {
    render(<ProductSearchList products={PRODUCTS} />);

    await userEvent.type(screen.getByRole("searchbox"), "shoe");

    expect(shownNames()).toEqual(["Red shoe", "Blue shoe"]);
  });

  it("shows every product again after Clear", async () => {
    render(<ProductSearchList products={PRODUCTS} />);
    await userEvent.type(screen.getByRole("searchbox"), "shoe");

    await userEvent.click(screen.getByRole("button", { name: SEARCH_LABELS.clear }));

    expect(shownNames()).toEqual(["Red shoe", "Blue shoe", "Jute bag"]);
  });
});
