"use client";

import { ERROR_LABELS } from "@/constants/app";
import styles from "./error.module.css";

// For every page without an error page of its own, such as the cart, checkout and profile.
export default function PageError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className={styles.page}>
      <div role="alert" className={styles.message}>
        <p>{ERROR_LABELS.message}</p>
        <button type="button" className={styles.retry} onClick={retry}>
          {ERROR_LABELS.retry}
        </button>
      </div>
    </main>
  );
}
