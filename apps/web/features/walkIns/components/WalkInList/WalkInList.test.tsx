// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { WalkInList } from "./WalkInList";

vi.mock("@/features/walkIns/walkIns.actions", () => ({
  serveWalkInAction: vi.fn(),
  closeWalkInAction: vi.fn(),
}));

const openedAt = new Date().toISOString();
const RAVI = { id: "w1", name: "Ravi", phone: "9876543210", itemCount: 1, openedAt };
const MEERA = { id: "w2", name: "Meera", phone: "9123456780", itemCount: 0, openedAt };

it("offers to serve everyone but the customer being served now", () => {
  render(<WalkInList walkIns={[RAVI, MEERA]} servedId="w1" next="/products" />);

  const [ravi, meera] = screen.getAllByRole("listitem") as [HTMLElement, HTMLElement];
  expect(within(ravi).getByText("Serving now")).toBeDefined();
  expect(within(ravi).queryByRole("button", { name: "Serve Ravi" })).toBeNull();
  expect(within(ravi).getByText(/1 item in cart/)).toBeDefined();
  expect(within(ravi).getByRole("link", { name: "Open cart" })).toBeDefined();
  expect(within(meera).queryByRole("link", { name: "Open cart" })).toBeNull();
  expect(within(meera).getByRole("button", { name: "Serve Meera" })).toBeDefined();
  expect(screen.getAllByRole("button", { name: /^Close/ })).toHaveLength(2);
});

it("says so when nobody is being served", () => {
  render(<WalkInList walkIns={[]} servedId={undefined} next="/products" />);

  expect(screen.getByText(/Nobody yet/)).toBeDefined();
});
