// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PRODUCT_DETAIL_LABELS } from "@/features/products/products.constants";
import { ProductDetail } from "./ProductDetail";

const PRODUCT = {
  name: "Cotton kurta",
  description: "Hand-spun cotton.\nMachine washable.",
  pricePaise: 129900,
  imageUrl: "https://picsum.photos/seed/kurta/600/600",
  stock: 5,
};

describe("ProductDetail", () => {
  it("shows the product name as the page heading", () => {
    render(<ProductDetail product={PRODUCT} />);

    expect(screen.getByRole("heading", { level: 1, name: PRODUCT.name })).toBeDefined();
  });

  it("shows the price in rupees", () => {
    render(<ProductDetail product={PRODUCT} />);

    expect(screen.getByText("₹1,299.00")).toBeDefined();
  });

  it("shows In stock when there is stock", () => {
    render(<ProductDetail product={PRODUCT} />);

    expect(screen.getByText(PRODUCT_DETAIL_LABELS.inStock)).toBeDefined();
    expect(screen.queryByText(PRODUCT_DETAIL_LABELS.outOfStock)).toBeNull();
  });

  it("shows Out of stock when stock is 0", () => {
    render(<ProductDetail product={{ ...PRODUCT, stock: 0 }} />);

    expect(screen.getByText(PRODUCT_DETAIL_LABELS.outOfStock)).toBeDefined();
    expect(screen.queryByText(PRODUCT_DETAIL_LABELS.inStock)).toBeNull();
  });

  it("shows the full description", () => {
    render(<ProductDetail product={PRODUCT} />);

    expect(screen.getByText(/Hand-spun cotton\.\s+Machine washable\./)).toBeDefined();
  });

  it("shows the product image described by its name", () => {
    render(<ProductDetail product={PRODUCT} />);

    expect(screen.getByRole("img", { name: PRODUCT.name })).toBeDefined();
  });

  it("links back to the products grid", () => {
    render(<ProductDetail product={PRODUCT} />);

    const back = screen.getByRole("link", { name: PRODUCT_DETAIL_LABELS.back });
    expect(back.getAttribute("href")).toBe("/#products");
  });
});
