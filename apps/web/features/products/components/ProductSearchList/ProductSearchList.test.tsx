// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SEARCH_LABELS } from "@/features/products/products.constants";
import { ProductSearchList } from "./ProductSearchList";

// The real hook needs the Next.js router; the test's address bar stands in for it.
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

beforeEach(() => {
  window.history.replaceState(null, "", "/products");
});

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

  it("starts with the search in the URL", () => {
    window.history.replaceState(null, "", "/products?q=shoe");

    render(<ProductSearchList products={PRODUCTS} />);

    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("shoe");
    expect(shownNames()).toEqual(["Red shoe", "Blue shoe"]);
  });

  it("keeps the search in the URL without adding history, and leaves page alone", async () => {
    window.history.replaceState(null, "", "/products?page=2");
    const entries = window.history.length;
    render(<ProductSearchList products={PRODUCTS} />);

    await userEvent.type(screen.getByRole("searchbox"), "red & shoe");

    expect(new URLSearchParams(window.location.search).get("q")).toBe("red & shoe");
    expect(new URLSearchParams(window.location.search).get("page")).toBe("2");
    expect(window.history.length).toBe(entries);
  });

  it("removes q from the URL when the search is cleared", async () => {
    window.history.replaceState(null, "", "/products?q=shoe");
    render(<ProductSearchList products={PRODUCTS} />);

    await userEvent.type(screen.getByRole("searchbox"), "{Escape}");

    expect(window.location.href).toMatch(/\/products$/);
  });

  it("says that nothing matches, and restores the list from there", async () => {
    render(<ProductSearchList products={PRODUCTS} />);

    await userEvent.type(screen.getByRole("searchbox"), "sofa");

    const message = screen.getByText(SEARCH_LABELS.noMatch("sofa"));
    expect(screen.getByRole("status").textContent).toBe("0 products found");

    await userEvent.click(
      within(message.parentElement!).getByRole("button", { name: SEARCH_LABELS.clear }),
    );
    expect(shownNames()).toEqual(["Red shoe", "Blue shoe", "Jute bag"]);
  });

  it("returns focus to the search box after Clear", async () => {
    render(<ProductSearchList products={PRODUCTS} />);
    await userEvent.type(screen.getByRole("searchbox"), "shoe");

    await userEvent.click(screen.getByRole("button", { name: SEARCH_LABELS.clear }));

    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });

  it("focuses the search box when / is pressed, without typing it", async () => {
    render(<ProductSearchList products={PRODUCTS} />);

    await userEvent.keyboard("/");

    const input = screen.getByRole<HTMLInputElement>("searchbox");
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("");
  });

  it("leaves / alone while the shopper types in another field", async () => {
    render(
      <>
        <input aria-label="Phone" />
        <ProductSearchList products={PRODUCTS} />
      </>,
    );
    const phone = screen.getByRole<HTMLInputElement>("textbox", { name: "Phone" });

    await userEvent.type(phone, "1/2");

    expect(document.activeElement).toBe(phone);
    expect(phone.value).toBe("1/2");
  });
});
