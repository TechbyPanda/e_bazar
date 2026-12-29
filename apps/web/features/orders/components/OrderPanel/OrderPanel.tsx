"use client";

import { useEffect, type ReactNode } from "react";
import styles from "./OrderPanel.module.css";

// The same width as in orders.module.css: from here on, the list and the order are side by side.
const SIDE_BY_SIDE = "(min-width: 64rem)";

type OrderPanelProps = {
  /** Not set while the page shows the newest order by itself: a small screen shows the list then. */
  chosenId: string | undefined;
  children: ReactNode;
};

/** The box beside the list. On a small screen it takes the list's place, so it starts at the top like a new page. */
export function OrderPanel({ chosenId, children }: OrderPanelProps) {
  useEffect(() => {
    if (chosenId && !window.matchMedia(SIDE_BY_SIDE).matches) window.scrollTo(0, 0);
  }, [chosenId]);

  return <div className={styles.panel}>{children}</div>;
}
