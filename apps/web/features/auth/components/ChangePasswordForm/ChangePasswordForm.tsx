"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import { changePasswordAction } from "@/features/auth/auth.actions";
import {
  AUTH_LABELS as LABELS,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/features/auth/auth.constants";
import { submitWithoutReset } from "@/lib/submitWithoutReset";
import styles from "@/features/auth/components/AuthForm/AuthForm.module.css";

// Show passwords instead of typing the new one twice: seeing it finds a typo sooner.
export function ChangePasswordForm({ email }: { email: string }) {
  const [error, formAction, isPending] = useActionState(changePasswordAction, null);
  const [isShown, setIsShown] = useState(false);
  const inputType = isShown ? "text" : "password";

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{LABELS.changePassword}</h1>
      <form
        action={formAction}
        onSubmit={(event) => submitWithoutReset(event, formAction)}
        className={styles.form}
      >
        {/* Tells password managers which account to update. */}
        <input type="text" name="username" defaultValue={email} autoComplete="username" hidden />
        <TextField
          label={LABELS.currentPassword}
          name="currentPassword"
          type={inputType}
          required
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete="current-password"
        />
        <TextField
          label={LABELS.newPassword}
          hint={LABELS.passwordHint}
          name="newPassword"
          type={inputType}
          required
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete="new-password"
        />
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={isShown}
            onChange={(event) => setIsShown(event.target.checked)}
          />
          {LABELS.showPasswords}
        </label>
        <FormError message={error} />
        <SubmitButton
          label={LABELS.changePassword}
          pendingLabel={LABELS.changingPassword}
          isPending={isPending}
        />
      </form>
      <Link href={ROUTES.profile} className={styles.link}>
        {LABELS.cancel}
      </Link>
    </section>
  );
}
