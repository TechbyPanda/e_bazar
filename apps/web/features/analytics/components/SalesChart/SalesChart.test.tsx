// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { SalesChart } from "./SalesChart";

const DAYS = [
  { day: "2026-12-26", totalPaise: 0, orderCount: 0 },
  { day: "2026-12-27", totalPaise: 64_900, orderCount: 1 },
  { day: "2026-12-28", totalPaise: 1_29_900, orderCount: 2 },
];

it("tells each day's sales with the arrow keys, from today back, and stops at the ends", async () => {
  render(<SalesChart days={DAYS} />);
  const readout = screen.getByRole("status");
  expect(readout.textContent).toContain("arrow keys");

  await userEvent.tab();
  await userEvent.keyboard("{ArrowLeft}");
  expect(readout.textContent).toBe("28 Dec: ₹1,299.00 · 2 orders");
  await userEvent.keyboard("{ArrowRight}");
  expect(readout.textContent).toContain("28 Dec");
  await userEvent.keyboard("{ArrowLeft}");
  expect(readout.textContent).toBe("27 Dec: ₹649.00 · 1 order");
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
  expect(readout.textContent).toBe("26 Dec: ₹0.00 · 0 orders");
});
