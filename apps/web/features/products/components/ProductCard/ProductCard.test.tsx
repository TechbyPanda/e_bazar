// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductCard } from "./ProductCard";

const OUT_OF_STOCK = "Out of stock";

const PRODUCT = {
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

  it("hides the out-of-stock badge when the product is in stock", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.queryByText(OUT_OF_STOCK)).toBeNull();
  });
});
