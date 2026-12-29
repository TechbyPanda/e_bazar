// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CheckoutForm } from "./CheckoutForm";

vi.mock("@/features/checkout/checkout.actions", () => ({ placeOrderAction: vi.fn() }));

afterEach(cleanup);

const CUSTOMER = { name: "Asha Verma", phone: "9876543210", address: "12 MG Road" };

it("says what the button does for the chosen way to pay", () => {
  render(
    <CheckoutForm customer={CUSTOMER} expectedPaise={649_00} paymentMethods={["COD", "DEMO"]} />,
  );
  expect(screen.getByRole("button", { name: "Place order" })).toBeTruthy();

  fireEvent.click(screen.getByRole("radio", { name: /Online/ }));

  expect(screen.getByRole("button", { name: "Pay ₹649.00" })).toBeTruthy();
});

it("asks for no payment when a gift card covers everything", () => {
  render(<CheckoutForm customer={CUSTOMER} expectedPaise={0} paymentMethods={["DEMO"]} />);

  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByText("Your gift card pays for everything.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Place order" })).toBeTruthy();
});
