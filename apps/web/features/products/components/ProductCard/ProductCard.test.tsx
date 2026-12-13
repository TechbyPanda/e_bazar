// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductCard } from "./ProductCard";

const OUT_OF_STOCK = "Out of stock";

const PRODUCT = {
  id: "665f1c2e8b3a4d0012345678",
  name: "Cotton kurta",
  pricePaise: 129900,
  imageUrl: "https://picsum.photos/seed/kurta/400/400",
  stock: 5,
};

describe("ProductCard", () => {
  it("shows the product name as a heading", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.getByRole("heading", { name: PRODUCT.name })).toBeDefined();
  });

  it("shows the price in rupees", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.getByText("₹1,299.00")).toBeDefined();
  });

  it("shows the product image described by its name", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.getByRole("img", { name: PRODUCT.name })).toBeDefined();
  });

  it("shows the out-of-stock badge when stock is 0", () => {
    render(<ProductCard product={{ ...PRODUCT, stock: 0 }} />);

    expect(screen.getByText(OUT_OF_STOCK)).toBeDefined();
  });

  it("links to the product's page, named after the product", () => {
    render(<ProductCard product={PRODUCT} />);

    const link = screen.getByRole("link", { name: PRODUCT.name });
    expect(link.getAttribute("href")).toBe(`/products/${PRODUCT.id}`);
  });

  it("has exactly one link, so the card is one stop for the keyboard", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("hides the out-of-stock badge when the product is in stock", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.queryByText(OUT_OF_STOCK)).toBeNull();
  });
});
