// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { setStoreActiveAction } from "@/features/staff/staff.actions";
import { StoreActiveButton } from "./StoreActiveButton";

vi.mock("@/features/staff/staff.actions", () => ({
  setStoreActiveAction: vi.fn(async () => ({ error: null, done: null })),
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(setStoreActiveAction).mockClear();
});

const STORE = { id: "s1", name: "Mumbai" };

it("asks before turning a store off, and does nothing when the answer is no", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  render(<StoreActiveButton store={{ ...STORE, isActive: true }} />);

  await userEvent.click(screen.getByRole("button", { name: "Turn off Mumbai" }));

  expect(confirm).toHaveBeenCalledOnce();
  expect(setStoreActiveAction).not.toHaveBeenCalled();
});

it("turns a store on without asking", async () => {
  const confirm = vi.spyOn(window, "confirm");
  render(<StoreActiveButton store={{ ...STORE, isActive: false }} />);

  await userEvent.click(screen.getByRole("button", { name: "Turn on Mumbai" }));

  expect(confirm).not.toHaveBeenCalled();
  const formData = vi.mocked(setStoreActiveAction).mock.calls[0]?.[1];
  expect(Object.fromEntries(formData ?? [])).toEqual({ id: "s1", isActive: "true" });
});
