"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import { signUpAction } from "@/features/auth/auth.actions";
import {
  AUTH_LABELS,
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/features/auth/auth.constants";
import type { AuthFormState } from "@/features/auth/auth.types";
import styles from "@/features/auth/components/AuthForm/AuthForm.module.css";
import { getAuthHref } from "@/features/auth/utils/getAuthHref";

const INITIAL_STATE: AuthFormState = { error: null, name: "", email: "" };

// `next`: where to go afterwards. The action checks it again, because a hidden field can be edited.
export function SignUpForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(signUpAction, INITIAL_STATE);

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{AUTH_LABELS.signUp}</h1>
      <form action={formAction} className={styles.form}>
        <input type="hidden" name="next" value={next} />
        <TextField
          label={AUTH_LABELS.name}
          name="name"
          defaultValue={state.name}
          required
          maxLength={NAME_MAX_LENGTH}
          autoComplete="name"
        />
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
          hint={AUTH_LABELS.passwordHint}
          name="password"
          type="password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete="new-password"
        />
        <FormError message={state.error} />
        <SubmitButton
          label={AUTH_LABELS.signUp}
          pendingLabel={AUTH_LABELS.signingUp}
          isPending={isPending}
        />
      </form>
      <p>
        {AUTH_LABELS.haveAccount}{" "}
        <Link href={getAuthHref(ROUTES.signIn, next)} className={styles.link}>
          {AUTH_LABELS.signIn}
        </Link>
      </p>
    </section>
  );
}
