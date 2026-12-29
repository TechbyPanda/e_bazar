"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import {
  AUTH_LABELS,
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/features/auth/auth.constants";
import { createStaffAction } from "@/features/staff/staff.actions";
import {
  NAME_MAX_LENGTH,
  STAFF_FORMS,
  STAFF_LABELS,
  type StaffKind,
} from "@/features/staff/staff.constants";
import type { StaffFormState } from "@/features/staff/staff.types";
import styles from "./StaffForm.module.css";

const INITIAL_STATE: StaffFormState = { error: null, name: "", email: "" };

// Makes the login of a store or of an analytics account.
export function StaffForm({ kind }: { kind: StaffKind }) {
  const [state, formAction, isPending] = useActionState(createStaffAction, INITIAL_STATE);
  const labels = STAFF_FORMS[kind];

  // autoComplete: the browser must not fill in the admin's own email and password.
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="kind" value={kind} />
      <TextField
        label={labels.name}
        name="name"
        defaultValue={state.name}
        required
        maxLength={NAME_MAX_LENGTH}
        autoComplete="off"
      />
      <TextField
        label={AUTH_LABELS.email}
        hint={labels.emailHint}
        name="email"
        type="email"
        defaultValue={state.email}
        required
        maxLength={EMAIL_MAX_LENGTH}
        autoComplete="off"
      />
      <TextField
        label={AUTH_LABELS.password}
        hint={STAFF_LABELS.passwordHint}
        name="password"
        type="password"
        required
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        autoComplete="new-password"
      />
      <FormError message={state.error} />
      <div className={adminStyles.actions}>
        <SubmitButton
          label={labels.title}
          pendingLabel={STAFF_LABELS.saving}
          isPending={isPending}
        />
        <Link href={ROUTES.adminStores} className={adminStyles.secondary}>
          {STAFF_LABELS.cancel}
        </Link>
      </div>
    </form>
  );
}
