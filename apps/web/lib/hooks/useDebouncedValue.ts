import { useEffect, useState } from "react";

/** `value`, but only after it has stopped changing for `delayMs`. */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // An updater, so a value that is itself a function is stored, not called.
    const timer = setTimeout(() => setDebouncedValue(() => value), delayMs);
    // A newer value (or unmounting) cancels the pending one, so only the last value gets through.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
