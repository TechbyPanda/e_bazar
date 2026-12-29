"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { AUTH_LABELS, EMAIL_MAX_LENGTH } from "@/features/auth/auth.constants";
import { PasswordField } from "@/features/staff/components/PasswordField/PasswordField";
import { SignInDetails } from "@/features/staff/components/SignInDetails/SignInDetails";
import { createAccountAction } from "@/features/staff/staff.actions";
import {
  ACCOUNT_FORMS,
  NAME_MAX_LENGTH,
  STAFF_LABELS,
  type AccountKind,
} from "@/features/staff/staff.constants";
import type { AccountFormState } from "@/features/staff/staff.types";
import styles from "./AccountForm.module.css";

const INITIAL_STATE: AccountFormState = { error: null, isDone: false, name: "", email: "" };

// Makes a login for someone else: a store, an analytics account or a customer.
export function AccountForm({ kind }: { kind: AccountKind }) {
  const [password, setPassword] = useState("");
  const [state, formAction, isPending] = useActionState(
    createAccountAction.bind(null, kind),
    INITIAL_STATE,
  );
  const labels = ACCOUNT_FORMS[kind];

  if (state.isDone) {
    return (
      <div className={styles.form}>
        <SignInDetails title={STAFF_LABELS.created} email={state.email} password={password} />
        <div className={adminStyles.actions}>
          <Link href={labels.listHref} className={adminStyles.secondary}>
            {STAFF_LABELS.done}
          </Link>
        </div>
      </div>
    );
  }

  // autoComplete: the browser must not fill in the admin's own email and password.
  return (
    <form action={formAction} className={styles.form}>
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
      <PasswordField label={AUTH_LABELS.password} value={password} onChange={setPassword} />
      <FormError message={state.error} />
      <div className={adminStyles.actions}>
        <SubmitButton
          label={labels.title}
          pendingLabel={STAFF_LABELS.saving}
          isPending={isPending}
        />
        <Link href={labels.listHref} className={adminStyles.secondary}>
          {STAFF_LABELS.cancel}
        </Link>
      </div>
    </form>
  );
}
