// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { applyCodeAction } from "@/features/discounts/discounts.actions";
import { DiscountBox } from "./DiscountBox";

vi.mock("@/features/discounts/discounts.actions", () => ({ applyCodeAction: vi.fn() }));

it("offers to replace the main coupon, and sends the refused code again", async () => {
  vi.mocked(applyCodeAction)
    .mockResolvedValueOnce({ error: "Only one main coupon fits.", code: "LESS300", replaces: true })
    .mockResolvedValueOnce({ error: null, code: "", replaces: false });
  const user = userEvent.setup();
  render(<DiscountBox />);

  await user.type(screen.getByLabelText("Coupon or gift card"), "LESS300");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Only one main coupon fits.");
  await user.click(screen.getByRole("button", { name: "Use LESS300 instead" }));

  const formData = vi.mocked(applyCodeAction).mock.calls[1]?.[1];
  expect(Object.fromEntries(formData ?? [])).toEqual({ code: "LESS300", replaceMain: "true" });
  expect(screen.queryByRole("alert")).toBeNull();
});
