// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TOAST_DURATION_MS } from "./ToastMessage";
import { ToastProvider, useToast } from "./ToastProvider";

function SaveButton() {
  const showToast = useToast();
  return <button onClick={() => showToast({ message: "Saved" })}>Save</button>;
}

function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
  render(
    <ToastProvider>
      <SaveButton />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("shows the message and takes it away by itself", () => {
  advance(TOAST_DURATION_MS - 1);
  expect(screen.getByText("Saved")).toBeTruthy();

  advance(1);
  expect(screen.queryByText("Saved")).toBeNull();
});

it("waits while the pointer is on it", () => {
  fireEvent.mouseEnter(screen.getByRole("listitem"));
  advance(TOAST_DURATION_MS * 2);
  expect(screen.getByText("Saved")).toBeTruthy();

  fireEvent.mouseLeave(screen.getByRole("listitem"));
  advance(TOAST_DURATION_MS);
  expect(screen.queryByText("Saved")).toBeNull();
});

it("closes on click", () => {
  fireEvent.click(screen.getByRole("button", { name: "Close message" }));
  expect(screen.queryByText("Saved")).toBeNull();
});
