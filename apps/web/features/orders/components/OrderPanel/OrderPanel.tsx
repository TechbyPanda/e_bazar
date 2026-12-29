"use client";

import { useEffect, type ReactNode } from "react";
import styles from "./OrderPanel.module.css";

// The same width as in orders.module.css: from here on, the list and the order are side by side.
const SIDE_BY_SIDE = "(min-width: 64rem)";

/** The box beside the list. On a small screen it takes the list's place, so it starts at the top like a new page. */
export function OrderPanel({ orderId, children }: { orderId: string; children: ReactNode }) {
  useEffect(() => {
    if (!window.matchMedia(SIDE_BY_SIDE).matches) window.scrollTo(0, 0);
  }, [orderId]);

  return <div className={styles.panel}>{children}</div>;
}
