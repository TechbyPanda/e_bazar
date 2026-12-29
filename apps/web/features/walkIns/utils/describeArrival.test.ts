import { expect, it } from "vitest";
import { describeArrival } from "./describeArrival";

// 1 am on 30 December in India, still the 29th in UTC.
const NOW = new Date("2026-12-29T19:30:00Z");

it("gives the time today, and the date too for an earlier day", () => {
  expect(describeArrival("2026-12-29T18:40:00Z", NOW)).toMatch(/^Came in at 12:10\sam$/);
  expect(describeArrival("2026-12-29T18:20:00Z", NOW)).toMatch(
    /^Came in on 29 Dec 2026, 11:50\spm$/,
  );
});
