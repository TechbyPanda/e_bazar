import { describe, expect, it } from "vitest";

import { formatPrice } from "@/features/products/utils/formatPrice";

describe("formatPrice", () => {
  it("turns paise into rupees with two decimals", () => {
    expect(formatPrice(44900)).toBe("₹449.00");
  });

  it("groups thousands with a comma", () => {
    expect(formatPrice(129900)).toBe("₹1,299.00");
  });

  it("uses Indian digit grouping for lakhs", () => {
    expect(formatPrice(12345678)).toBe("₹1,23,456.78");
  });
});
