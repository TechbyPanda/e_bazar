import { expect, it } from "vitest";
import { describeEnd, describeStatus } from "./describeGiftCard";

const NOW = new Date("2026-12-29T00:00:00Z");
const CARD = { isActive: true, balancePaise: 100, expiresAt: null };

it("names the last day a card works, in Indian time", () => {
  expect(describeEnd(null)).toBe("Always");
  expect(describeEnd("2026-12-31T18:30:00.000Z")).toBe("Until 31 Dec 2026");
});

it.each([
  ["On", {}],
  ["Turned off", { isActive: false, balancePaise: 0 }],
  ["Spent", { balancePaise: 0 }],
  ["Ended", { expiresAt: "2026-12-28T18:30:00.000Z" }],
])("says %s", (status, change) => {
  expect(describeStatus({ ...CARD, ...change }, NOW)).toBe(status);
});
