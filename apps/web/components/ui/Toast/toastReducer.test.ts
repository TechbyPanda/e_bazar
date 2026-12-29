import { expect, it } from "vitest";
import { MAX_TOASTS, toastReducer, type Toast } from "./toastReducer";

const SAVED: Toast = { id: 1, message: "Saved" };
const SENT: Toast = { id: 2, message: "Sent" };

it("adds the newest last", () => {
  expect(toastReducer([SAVED], { type: "add", toast: SENT })).toEqual([SAVED, SENT]);
});

it("replaces the same message instead of showing it twice", () => {
  const again = { id: 3, message: "Saved" };
  expect(toastReducer([SAVED, SENT], { type: "add", toast: again })).toEqual([SENT, again]);
});

it("drops the oldest when there are too many", () => {
  const full = Array.from({ length: MAX_TOASTS }, (_, id) => ({ id, message: `Message ${id}` }));
  const newest = { id: 9, message: "Newest" };
  expect(toastReducer(full, { type: "add", toast: newest })).toEqual([...full.slice(1), newest]);
});

it("removes only the one with this id", () => {
  expect(toastReducer([SAVED, SENT], { type: "remove", id: 1 })).toEqual([SENT]);
  expect(toastReducer([SAVED], { type: "remove", id: 99 })).toEqual([SAVED]);
});
