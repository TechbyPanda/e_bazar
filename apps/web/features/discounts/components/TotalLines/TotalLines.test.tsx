// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TotalLines } from "./TotalLines";

vi.mock("@/features/discounts/discounts.actions", () => ({ removeDiscountAction: vi.fn() }));

const PLAIN = {
  subtotalPaise: 100_00,
  discounts: [],
  totalPaise: 100_00,
  giftCards: [],
  payablePaise: 100_00,
};

function readTerms() {
  return screen.getAllByRole("term").map((term) => term.textContent);
}

it("is just the total without discounts and gift cards", () => {
  render(<TotalLines totals={PLAIN} />);

  expect(readTerms()).toEqual(["Total"]);
});

it("ends with what is left to pay after a gift card", () => {
  render(
    <TotalLines
      totals={{
        subtotalPaise: 100_00,
        discounts: [{ code: "SAVE10", amountPaise: 10_00 }],
        totalPaise: 90_00,
        giftCards: [{ id: "1", last4: "6789", amountPaise: 60_00 }],
        payablePaise: 30_00,
      }}
    />,
  );

  expect(readTerms()).toEqual([
    "Subtotal",
    "Coupon SAVE10",
    "Total",
    "Gift card ending in 6789",
    "To pay",
  ]);
  expect(screen.getAllByRole("definition").at(-1)?.textContent).toBe("₹30.00");
});
