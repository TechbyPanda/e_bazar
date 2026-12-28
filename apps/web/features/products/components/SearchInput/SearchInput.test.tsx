// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SEARCH_LABELS } from "@/features/products/products.constants";
import { SearchInput } from "./SearchInput";

function renderSearchInput(value: string) {
  const onChange = vi.fn();
  const onClear = vi.fn();
  render(
    <SearchInput label={SEARCH_LABELS.input} value={value} onChange={onChange} onClear={onClear} />,
  );
  return { onChange, onClear };
}

describe("SearchInput", () => {
  it("is a search box named by its label, showing the value it is given", () => {
    renderSearchInput("shoe");

    const input = screen.getByRole<HTMLInputElement>("searchbox", { name: SEARCH_LABELS.input });
    expect(input.value).toBe("shoe");
  });

  it("calls onChange with the new text, not the event", async () => {
    const { onChange } = renderSearchInput("sho");

    await userEvent.type(screen.getByRole("searchbox"), "e");

    expect(onChange).toHaveBeenCalledExactlyOnceWith("shoe");
  });

  it("has no Clear button when it is empty", () => {
    renderSearchInput("");

    expect(screen.queryByRole("button", { name: SEARCH_LABELS.clear })).toBeNull();
  });

  it("calls onClear when Clear is clicked", async () => {
    const { onClear } = renderSearchInput("shoe");

    await userEvent.click(screen.getByRole("button", { name: SEARCH_LABELS.clear }));

    expect(onClear).toHaveBeenCalledOnce();
  });

  it("calls onClear when Escape is pressed in the box", async () => {
    const { onClear } = renderSearchInput("shoe");

    await userEvent.type(screen.getByRole("searchbox"), "{Escape}");

    expect(onClear).toHaveBeenCalledOnce();
  });
});
