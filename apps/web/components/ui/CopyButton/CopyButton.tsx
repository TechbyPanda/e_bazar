"use client";

import { useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import adminStyles from "@/features/admin/styles/admin.module.css";
import styles from "./CopyButton.module.css";

const LABELS = {
  copied: "Copied.",
  failed: "Couldn't copy. Select the text above instead.",
} as const;

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copyState, setCopyState] = useState<"copied" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <>
      <div className={styles.copy}>
        <button type="button" className={adminStyles.primary} onClick={copy}>
          {label}
        </button>
        <span role="status">{copyState === "copied" && LABELS.copied}</span>
      </div>
      <FormError message={copyState === "failed" ? LABELS.failed : null} />
    </>
  );
}
