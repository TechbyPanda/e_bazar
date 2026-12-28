// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SEARCH_DELAY_MS, SEARCH_LABELS } from "@/features/products/products.constants";
import { ProductSearchForm } from "./ProductSearchForm";

const replace = vi.hoisted(() => vi.fn());
const router = vi.hoisted(() => ({ replace }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const NO_SCROLL = { scroll: false };

function searchBox() {
  return screen.getByRole<HTMLInputElement>("searchbox", { name: SEARCH_LABELS.input });
}

function type(text: string) {
  fireEvent.change(searchBox(), { target: { value: text } });
}

function wait(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
  replace.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("ProductSearchForm", () => {
  it("is a GET form to /products that sends only q, so it works without JavaScript", () => {
    render(<ProductSearchForm search="red shoe" />);

    const form = screen.getByRole<HTMLFormElement>("search");
    expect(form.method).toBe("get");
    expect(form.getAttribute("action")).toBe("/products");
    expect([...new FormData(form)]).toEqual([["q", "red shoe"]]);
  });

  it("does not search by itself when the page opens", () => {
    render(<ProductSearchForm search="shoe" />);

    wait(SEARCH_DELAY_MS * 2);

    expect(searchBox().value).toBe("shoe");
    expect(replace).not.toHaveBeenCalled();
  });

  it("searches once per pause in typing", () => {
    render(<ProductSearchForm />);

    for (const text of ["r", "re", "red &"]) {
      type(text);
      wait(SEARCH_DELAY_MS - 1);
    }
    expect(replace).not.toHaveBeenCalled();
    wait(SEARCH_DELAY_MS);

    expect(replace).toHaveBeenCalledExactlyOnceWith("/products?q=red+%26", NO_SCROLL);
  });

  it("does not search again when only spaces were added", () => {
    render(<ProductSearchForm search="shoe" />);

    type("shoe ");
    wait(SEARCH_DELAY_MS);

    expect(replace).not.toHaveBeenCalled();
  });

  it("searches at once on submit, and not a second time after the pause", () => {
    render(<ProductSearchForm />);
    type("shoe");

    fireEvent.submit(screen.getByRole("search"));
    expect(replace).toHaveBeenCalledExactlyOnceWith("/products?q=shoe", NO_SCROLL);

    wait(SEARCH_DELAY_MS * 2);
    expect(replace).toHaveBeenCalledOnce();
  });

  it("shows every product again after Clear, with focus back in the box", () => {
    render(<ProductSearchForm search="shoe" />);

    fireEvent.click(screen.getByRole("button", { name: SEARCH_LABELS.clear }));

    expect(searchBox().value).toBe("");
    expect(document.activeElement).toBe(searchBox());
    expect(replace).toHaveBeenCalledExactlyOnceWith("/products", NO_SCROLL);
  });

  it("keeps letters typed while the results of an earlier search arrive", () => {
    const { rerender } = render(<ProductSearchForm />);
    type("sh");
    wait(SEARCH_DELAY_MS);
    type("shoe");

    rerender(<ProductSearchForm search="sh" />);

    expect(searchBox().value).toBe("shoe");
  });

  it("follows the page when it moves to another search, without searching again", () => {
    const { rerender } = render(<ProductSearchForm search="shoe" />);

    rerender(<ProductSearchForm />);
    wait(SEARCH_DELAY_MS * 2);

    expect(searchBox().value).toBe("");
    expect(replace).not.toHaveBeenCalled();
  });

  it("focuses the box when / is pressed, without typing it", () => {
    render(<ProductSearchForm />);

    const wasNotPrevented = fireEvent.keyDown(document.body, { key: "/" });

    expect(document.activeElement).toBe(searchBox());
    expect(wasNotPrevented).toBe(false);
  });

  it("leaves / alone while the shopper types in another field", () => {
    render(
      <>
        <input aria-label="Phone" />
        <ProductSearchForm />
      </>,
    );
    const phone = screen.getByRole("textbox", { name: "Phone" });
    phone.focus();

    const wasNotPrevented = fireEvent.keyDown(phone, { key: "/" });

    expect(document.activeElement).toBe(phone);
    expect(wasNotPrevented).toBe(true);
  });
});
