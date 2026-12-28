"use client";

import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import styles from "@/features/admin/styles/admin.module.css";

export default function AdminError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className={styles.page}>
      <div role="alert" className={styles.heading}>
        <p>{ADMIN_LABELS.error}</p>
        <button type="button" className={styles.secondary} onClick={retry}>
          {ADMIN_LABELS.retry}
        </button>
      </div>
    </main>
  );
}
