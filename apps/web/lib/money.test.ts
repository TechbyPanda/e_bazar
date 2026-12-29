import { describe, expect, it } from "vitest";

import { formatPrice, parsePrice, toPriceText } from "@/lib/money";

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

describe("parsePrice", () => {
  it.each([
    ["499", 49_900],
    ["19.99", 1_999],
    ["19.9", 1_990],
    ["₹1,299.50", 129_950],
    ["0.01", 1],
    ["100000", 1_00_000_00],
  ])("reads %s as %i paise", (text, paise) => {
    expect(parsePrice(text)).toBe(paise);
  });

  it.each(["", "0", "-5", "abc", "1.999", "1e3", "100000.01"])("refuses %j", (text) => {
    expect(parsePrice(text)).toBeNull();
  });

  it("reads back the text it fills the box with", () => {
    expect(parsePrice(toPriceText(1_999))).toBe(1_999);
  });
});
