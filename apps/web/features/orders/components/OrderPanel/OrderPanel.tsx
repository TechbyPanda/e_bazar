"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./OrderPanel.module.css";

// The same width as in orders.module.css: from here on, the list and the order are side by side.
const SIDE_BY_SIDE = "(min-width: 64rem)";

type OrderPanelProps = {
  /** Not set while the page shows the newest order by itself: a small screen shows the list then. */
  chosenId: string | undefined;
  children: ReactNode;
};

/**
 * The box beside the list. On a small screen it takes the list's place: it starts at the top like a new page, and Back
 * returns to the same place in the list. The browser can't do that itself: it scrolls before the list is there again.
 */
export function OrderPanel({ chosenId, children }: OrderPanelProps) {
  const listPosition = useRef(0);

  // Before the browser paints, so nobody sees the page jump.
  useLayoutEffect(() => {
    if (window.matchMedia(SIDE_BY_SIDE).matches) return;
    if (chosenId) {
      window.scrollTo(0, 0);
      return;
    }

    window.scrollTo(0, listPosition.current);
    const rememberPosition = () => {
      listPosition.current = window.scrollY;
    };
    window.addEventListener("scroll", rememberPosition);
    return () => window.removeEventListener("scroll", rememberPosition);
  }, [chosenId]);

  return <div className={styles.panel}>{children}</div>;
}
