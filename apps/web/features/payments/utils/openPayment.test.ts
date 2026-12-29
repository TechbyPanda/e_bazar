import { afterEach, expect, it, vi } from "vitest";
import { startPayment } from "@/features/payments/payments.service";
import { openPayment } from "./openPayment";

vi.mock("@/features/payments/payments.service", () => ({ startPayment: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

it("needs no payment page for cash", async () => {
  expect(await openPayment("o1", "COD")).toBe("/orders/o1");
  expect(startPayment).not.toHaveBeenCalled();
});

it("goes to the payment page once the payment has started", async () => {
  vi.mocked(startPayment).mockResolvedValue(true);
  expect(await openPayment("o1", "DEMO")).toBe("/orders/o1/pay");
});

it("goes to the order when a gift card already paid for everything", async () => {
  vi.mocked(startPayment).mockResolvedValue(false);
  expect(await openPayment("o1", "DEMO")).toBe("/orders/o1");
});

it("still shows the order when the gateway doesn't answer", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(startPayment).mockRejectedValue(new Error("down"));
  expect(await openPayment("o1", "DEMO")).toBe("/orders/o1?payment=failed");
});
