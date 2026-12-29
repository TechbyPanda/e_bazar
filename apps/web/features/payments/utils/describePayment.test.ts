import { expect, it } from "vitest";
import { describePayment } from "./describePayment";

const ORDER = { paymentMethod: "DEMO", paymentStatus: "paid", payablePaise: 100_00 } as const;

it.each([
  [{}, "Paid online (demo)"],
  [{ paymentStatus: "waiting" }, "Waiting for payment"],
  [{ paymentStatus: "expired" }, "Not paid in time"],
  [{ paymentMethod: "COD", paymentStatus: "unpaid" }, "Cash on delivery"],
  [{ paymentMethod: "COD" }, "Paid in cash on delivery"],
  [{ paymentMethod: "COUNTER" }, "Paid in the store"],
  [{ paymentMethod: "COD", payablePaise: 0 }, "Paid with gift card"],
] as const)("%j is %s", (changes, text) => {
  expect(describePayment({ ...ORDER, ...changes })).toBe(text);
});
