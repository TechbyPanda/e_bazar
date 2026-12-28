import { useEffect, type RefObject } from "react";

const TYPING_FIELDS = "input, textarea, select, [contenteditable='true']";

function isTypingInField(event: KeyboardEvent) {
  return event.target instanceof Element && event.target.closest(TYPING_FIELDS) !== null;
}

/** Pressing "/" anywhere on the page focuses the element, unless the shopper is typing in a field. */
export function useSlashToFocus(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
      if (event.key !== "/" || hasModifier || isTypingInField(event)) return;
      // Without this, the "/" is typed into the box that just got focus.
      event.preventDefault();
      ref.current?.focus();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [ref]);
}
