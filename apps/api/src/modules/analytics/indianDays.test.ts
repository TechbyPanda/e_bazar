import { expect, it } from "vitest";
import { listIndianDays, startOfIndianDay } from "./indianDays.ts";

it("starts the new day at midnight in India, 18:30 UTC", () => {
  expect(listIndianDays(2, new Date("2026-12-28T18:29:59Z"))).toEqual(["2026-12-27", "2026-12-28"]);
  expect(listIndianDays(2, new Date("2026-12-28T18:30:00Z"))).toEqual(["2026-12-28", "2026-12-29"]);
});

it("goes back over the end of a month and a year", () => {
  expect(listIndianDays(3, new Date("2027-01-01T06:00:00Z"))).toEqual([
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
  ]);
});

it("knows when an Indian day starts", () => {
  expect(startOfIndianDay("2026-12-28").toISOString()).toBe("2026-12-27T18:30:00.000Z");
});
