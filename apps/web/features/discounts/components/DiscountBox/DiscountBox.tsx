"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { TextField } from "@/components/ui/TextField/TextField";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { applyCodeAction } from "@/features/discounts/discounts.actions";
import { DISCOUNT_LABELS as LABELS } from "@/features/discounts/discounts.constants";
import type { DiscountBoxState } from "@/features/discounts/discounts.types";
import styles from "./DiscountBox.module.css";

const INITIAL_STATE: DiscountBoxState = { error: null, code: "", replaces: false };

export function DiscountBox() {
  const [state, formAction, isPending] = useActionState(applyCodeAction, INITIAL_STATE);

  return (
    <div className={styles.box}>
      <form action={formAction} className={styles.form}>
        <TextField
          label={LABELS.code}
          name="code"
          defaultValue={state.code}
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
        <button type="submit" disabled={isPending} className={adminStyles.secondary}>
          {isPending ? LABELS.applying : LABELS.apply}
        </button>
      </form>
      <FormError message={state.error} />
      {/* Its own form: the code it offers is the one that was refused, whatever is in the box by now. */}
      {state.replaces && (
        <form action={formAction}>
          <input type="hidden" name="code" value={state.code} />
          <input type="hidden" name="replaceMain" value="true" />
          <button type="submit" disabled={isPending} className={adminStyles.secondary}>
            {LABELS.replace(state.code)}
          </button>
        </form>
      )}
    </div>
  );
}
