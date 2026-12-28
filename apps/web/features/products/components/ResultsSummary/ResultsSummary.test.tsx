// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ResultsSummary } from "./ResultsSummary";

describe("ResultsSummary", () => {
  it("says which products are shown out of how many", () => {
    render(<ResultsSummary page={2} pageSize={12} total={40} />);

    expect(screen.getByText("Showing 13–24 of 40 products")).toBeDefined();
  });

  it("uses the singular for a single product", () => {
    render(<ResultsSummary page={1} pageSize={12} total={1} />);

    expect(screen.getByText("Showing 1 product")).toBeDefined();
  });

  it("renders nothing when there are no products", () => {
    const { container } = render(<ResultsSummary page={1} pageSize={12} total={0} />);

    expect(container.innerHTML).toBe("");
  });
});
