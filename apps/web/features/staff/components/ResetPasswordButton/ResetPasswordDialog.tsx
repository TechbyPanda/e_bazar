import { useActionState, useEffect, useId, useRef, useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { PasswordField } from "@/features/staff/components/PasswordField/PasswordField";
import { SignInDetails } from "@/features/staff/components/SignInDetails/SignInDetails";
import { setPasswordAction } from "@/features/staff/staff.actions";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import type { PasswordFormState, StaffAccount } from "@/features/staff/staff.types";
import styles from "./ResetPasswordDialog.module.css";

const INITIAL_STATE: PasswordFormState = { error: null, isDone: false };

type ResetPasswordDialogProps = {
  account: Pick<StaffAccount, "id" | "name" | "email">;
  onClose: () => void;
};

export function ResetPasswordDialog({ account, onClose }: ResetPasswordDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [password, setPassword] = useState("");
  const [state, formAction, isPending] = useActionState(
    setPasswordAction.bind(null, account.id),
    INITIAL_STATE,
  );

  // showModal, not the `open` attribute: it keeps the keyboard inside, and Escape closes it.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const closeButton = (label: string) => (
    <button
      type="button"
      className={adminStyles.secondary}
      onClick={() => dialogRef.current?.close()}
    >
      {label}
    </button>
  );

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId} className={adminStyles.subtitle}>
        {LABELS.resetPasswordNamed(account.name)}
      </h2>
      {state.isDone ? (
        <>
          <SignInDetails title={LABELS.passwordChanged} email={account.email} password={password} />
          {closeButton(LABELS.done)}
        </>
      ) : (
        <form action={formAction} className={styles.form}>
          <p className={adminStyles.muted}>{LABELS.resetHint}</p>
          <PasswordField label={LABELS.newPassword} value={password} onChange={setPassword} />
          <FormError message={state.error} />
          <div className={adminStyles.actions}>
            <SubmitButton
              label={LABELS.savePassword}
              pendingLabel={LABELS.savingPassword}
              isPending={isPending}
            />
            {closeButton(LABELS.cancel)}
          </div>
        </form>
      )}
    </dialog>
  );
}
