// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { changeCartItemAction } from "@/features/cart/cart.actions";
import type { CartActionState, CartItem } from "@/features/cart/cart.types";
import { CartItemRow } from "./CartItemRow";

vi.mock("@/features/cart/cart.actions", () => ({ changeCartItemAction: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const ITEM: CartItem = {
  product: { id: "p1", name: "Cotton tote", pricePaise: 100_00, imageUrl: "", stock: 5 },
  quantity: 1,
  lineTotalPaise: 100_00,
};

/** Every call of the action waits until the test answers it. */
function holdAnswers() {
  const answers: ((state: CartActionState) => void)[] = [];
  vi.mocked(changeCartItemAction).mockImplementation(
    () => new Promise((resolve) => answers.push(resolve)),
  );
  return (error: string | null) => act(async () => answers.shift()?.({ error, added: false }));
}

async function click(name: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
}

it("shows a new quantity and its price before the API has answered", async () => {
  const answer = holdAnswers();
  render(<CartItemRow item={ITEM} />);

  await click("Increase quantity");
  await click("Increase quantity");

  expect(screen.getByText("3")).toBeTruthy();
  expect(screen.getByText("₹300.00")).toBeTruthy();
  await answer(null);
  await answer(null);
  const sent = vi.mocked(changeCartItemAction).mock.calls.map(([, form]) => form.get("quantity"));
  expect(sent).toEqual(["2", "3"]);
});

it("goes back and says why when the API refuses", async () => {
  const answer = holdAnswers();
  render(<CartItemRow item={ITEM} />);

  await click("Increase quantity");
  await answer("Only 1 left of Cotton tote");

  expect(screen.getByText("1")).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toBe("Only 1 left of Cotton tote");
});

it("can't be clicked while it is being removed", async () => {
  const answer = holdAnswers();
  render(<CartItemRow item={ITEM} />);

  await click("Remove");

  expect(screen.getByRole("button", { name: "Removing…" })).toHaveProperty("disabled", true);
  expect(screen.getByRole("button", { name: "Increase quantity" })).toHaveProperty(
    "disabled",
    true,
  );
  await answer(null);
});
