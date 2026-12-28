// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SEARCH_LABELS } from "@/features/products/products.constants";
import { ProductSearchForm } from "./ProductSearchForm";

describe("ProductSearchForm", () => {
  it("is a GET form to /products that sends only q, so it works without JavaScript", () => {
    render(<ProductSearchForm search="red shoe" />);

    const form = screen.getByRole<HTMLFormElement>("search");
    expect(form.method).toBe("get");
    expect(form.getAttribute("action")).toBe("/products");
    expect([...new FormData(form)]).toEqual([["q", "red shoe"]]);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: SEARCH_LABELS.submit }).type).toBe(
      "submit",
    );
  });

  it("shows the current search in the box", () => {
    render(<ProductSearchForm search="shoe" />);

    const input = screen.getByRole<HTMLInputElement>("searchbox", { name: SEARCH_LABELS.all });
    expect(input.value).toBe("shoe");
  });
});
