"use client";

import { useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import styles from "./SignInDetails.module.css";

type SignInDetailsProps = {
  title: string;
  email: string;
  password: string;
};

// The only time a password is shown: the API keeps just a hash of it.
export function SignInDetails({ title, email, password }: SignInDetailsProps) {
  const [copyState, setCopyState] = useState<"copied" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `${AUTH_LABELS.email}: ${email}\n${AUTH_LABELS.password}: ${password}`,
      );
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className={styles.details}>
      <p role="status" className={adminStyles.done}>
        {title}
      </p>
      <dl className={styles.list}>
        <dt>{AUTH_LABELS.email}</dt>
        <dd>{email}</dd>
        <dt>{AUTH_LABELS.password}</dt>
        <dd>{password}</dd>
      </dl>
      <p className={adminStyles.muted}>{LABELS.showOnce}</p>
      <div className={styles.copy}>
        <button type="button" className={adminStyles.primary} onClick={copy}>
          {LABELS.copyDetails}
        </button>
        <span role="status">{copyState === "copied" && LABELS.copied}</span>
      </div>
      <FormError message={copyState === "failed" ? LABELS.copyFailed : null} />
    </div>
  );
}
