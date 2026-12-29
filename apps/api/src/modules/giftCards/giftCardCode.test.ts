import { expect, it } from "vitest";
import { createGiftCardCode, formatGiftCardCode, normalizeGiftCardCode } from "./giftCardCode.ts";

it("makes a different code of 16 clear characters each time", () => {
  const codes = Array.from({ length: 50 }, createGiftCardCode);

  expect(new Set(codes).size).toBe(50);
  for (const code of codes) expect(code).toMatch(/^[A-HJKMNP-Z2-9]{16}$/);
});

it("shows groups of four, and reads them back however they are typed", () => {
  expect(formatGiftCardCode("ABCDEFGH23456789")).toBe("ABCD-EFGH-2345-6789");
  expect(normalizeGiftCardCode(" abcd-efgh 2345-6789 ")).toBe("ABCDEFGH23456789");
});
