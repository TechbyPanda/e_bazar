// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { createGiftCardAction } from "@/features/giftCards/giftCards.actions";
import { GiftCardForm } from "./GiftCardForm";

vi.mock("@/features/giftCards/giftCards.actions", () => ({ createGiftCardAction: vi.fn() }));

it("shows the new code once, ready to copy", async () => {
  vi.mocked(createGiftCardAction).mockResolvedValueOnce({
    error: null,
    amountError: null,
    values: { amount: "100", customerEmail: "", endsOn: "" },
    created: { code: "ABCD-EFGH-2345-6789", amountPaise: 100_00, customerEmail: null },
  });
  const user = userEvent.setup();
  render(<GiftCardForm />);

  await user.type(screen.getByLabelText("Amount, in ₹"), "100");
  await user.click(screen.getByRole("button", { name: "Add gift card" }));
  await user.click(await screen.findByRole("button", { name: "Copy code" }));

  expect(await navigator.clipboard.readText()).toBe("ABCD-EFGH-2345-6789");
  expect(screen.getByText("Copied.")).toBeTruthy();
  expect(screen.queryByLabelText("Amount, in ₹")).toBeNull();
});
