// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDebouncedValue } from "./useDebouncedValue";

const DELAY_MS = 300;

function renderDebounced(initialValue: string) {
  return renderHook(({ value }) => useDebouncedValue(value, DELAY_MS), {
    initialProps: { value: initialValue },
  });
}

function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useDebouncedValue", () => {
  it("returns the first value immediately", () => {
    const { result } = renderDebounced("shoe");

    expect(result.current).toBe("shoe");
  });

  it("returns a new value only after the delay", () => {
    const { result, rerender } = renderDebounced("");
    rerender({ value: "shoe" });

    advance(DELAY_MS - 1);
    expect(result.current).toBe("");

    advance(1);
    expect(result.current).toBe("shoe");
  });

  it("skips values that are replaced before the delay is over", () => {
    const seen: string[] = [];
    const { rerender } = renderHook(
      ({ value }) => {
        seen.push(useDebouncedValue(value, DELAY_MS));
      },
      { initialProps: { value: "" } },
    );

    for (const value of ["s", "sh", "shoe"]) {
      rerender({ value });
      advance(DELAY_MS - 1);
    }
    advance(DELAY_MS);

    expect(new Set(seen)).toEqual(new Set(["", "shoe"]));
  });

  it("leaves no timer running after unmount", () => {
    const { rerender, unmount } = renderDebounced("");
    rerender({ value: "shoe" });

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
