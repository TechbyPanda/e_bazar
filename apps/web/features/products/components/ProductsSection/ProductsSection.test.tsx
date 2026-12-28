// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductsSection } from "./ProductsSection";

const TITLE = "All products";

describe("ProductsSection", () => {
  it("shows the title as a level-2 heading by default", () => {
    render(<ProductsSection title={TITLE}>grid</ProductsSection>);

    expect(screen.getByRole("heading", { level: 2, name: TITLE })).toBeDefined();
  });

  it("shows the title as a level-1 heading when it is the page's main heading", () => {
    render(
      <ProductsSection title={TITLE} headingLevel={1}>
        grid
      </ProductsSection>,
    );

    expect(screen.getByRole("heading", { level: 1, name: TITLE })).toBeDefined();
  });

  it("names the section by its title", () => {
    render(<ProductsSection title={TITLE}>grid</ProductsSection>);

    expect(screen.getByRole("region", { name: TITLE })).toBeDefined();
  });
});
