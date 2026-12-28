import { expect, it } from "vitest";
import { getAxisMax } from "./getAxisMax";

it.each([
  [0, 1],
  [1, 1],
  [649, 1000],
  [1000, 1000],
  [1001, 2000],
  [2_100, 5000],
  [5_001, 10_000],
])("%d → %d", (value, expected) => {
  expect(getAxisMax(value)).toBe(expected);
});
