"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import { signInAction } from "@/features/auth/auth.actions";
import { AUTH_LABELS, EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH } from "@/features/auth/auth.constants";
import type { AuthFormState } from "@/features/auth/auth.types";
import styles from "@/features/auth/components/AuthForm/AuthForm.module.css";
import { getAuthHref } from "@/features/auth/utils/getAuthHref";

const INITIAL_STATE: AuthFormState = { error: null, name: "", email: "" };

// `next`: where to go afterwards. The action checks it again, because a hidden field can be edited.
export function SignInForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(signInAction, INITIAL_STATE);

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{AUTH_LABELS.signIn}</h1>
      <form action={formAction} className={styles.form}>
        <input type="hidden" name="next" value={next} />
        <TextField
          label={AUTH_LABELS.email}
          name="email"
          type="email"
          defaultValue={state.email}
          required
          maxLength={EMAIL_MAX_LENGTH}
          autoComplete="username"
        />
        <TextField
          label={AUTH_LABELS.password}
          name="password"
          type="password"
          required
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete="current-password"
        />
        <FormError message={state.error} />
        <SubmitButton
          label={AUTH_LABELS.signIn}
          pendingLabel={AUTH_LABELS.signingIn}
          isPending={isPending}
        />
      </form>
      <p>
        {AUTH_LABELS.noAccount}{" "}
        <Link href={getAuthHref(ROUTES.signUp, next)} className={styles.link}>
          {AUTH_LABELS.signUp}
        </Link>
      </p>
    </section>
  );
}
