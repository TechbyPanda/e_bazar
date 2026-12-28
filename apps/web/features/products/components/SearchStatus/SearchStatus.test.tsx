// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SearchStatus } from "./SearchStatus";

describe("SearchStatus", () => {
  it.each([
    [0, "0 products found"],
    [1, "1 product found"],
    [5, "5 products found"],
  ])("says how many products were found for %i", (count, expected) => {
    render(<SearchStatus count={count} />);

    expect(screen.getByRole("status").textContent).toBe(expected);
  });
});
