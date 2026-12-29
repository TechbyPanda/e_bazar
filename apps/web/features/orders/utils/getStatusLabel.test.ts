import { expect, it } from "vitest";
import { getStatusLabel } from "./getStatusLabel";

it.each([
  ["unpaid", "Placed"],
  ["paid", "Placed"],
  ["waiting", "Not paid yet"],
  ["expired", "Cancelled"],
] as const)("a placed order that is %s shows %s", (paymentStatus, label) => {
  expect(getStatusLabel({ status: "placed", paymentStatus })).toBe(label);
});
