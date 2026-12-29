// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { serveWalkInAction } from "@/features/walkIns/walkIns.actions";
import { SwitchMenu } from "./SwitchMenu";

vi.mock("@/features/walkIns/walkIns.actions", () => ({ serveWalkInAction: vi.fn() }));

it("switches to another customer and stays on the page, search included", async () => {
  // jsdom has no popovers.
  HTMLElement.prototype.hidePopover = vi.fn();
  window.history.replaceState(null, "", "/products?q=saree&page=2");
  const openedAt = "2026-12-29T05:00:00Z";
  render(
    <SwitchMenu
      others={[{ id: "w2", name: "Meera", phone: "9123456780", itemCount: 2, openedAt }]}
    />,
  );

  await userEvent.click(
    screen.getByRole("button", { name: /Meera 2 items in cart/, hidden: true }),
  );

  const formData = vi.mocked(serveWalkInAction).mock.calls[0]?.[0];
  expect(Object.fromEntries(formData ?? [])).toEqual({
    id: "w2",
    next: "/products?q=saree&page=2",
  });
});
