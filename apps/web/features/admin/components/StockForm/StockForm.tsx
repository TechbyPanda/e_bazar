"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { adjustStockAction } from "@/features/admin/admin.actions";
import { ADMIN_PRODUCT_LABELS } from "@/features/admin/admin.constants";
import type { RowActionState } from "@/features/admin/admin.types";
import adminStyles from "@/features/admin/styles/admin.module.css";
import styles from "./StockForm.module.css";

const INITIAL_STATE: RowActionState = { error: null, done: null };

type StockFormProps = {
  productId: string;
  productName: string;
};

export function StockForm({ productId, productName }: StockFormProps) {
  const [state, formAction, isPending] = useActionState(adjustStockAction, INITIAL_STATE);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="id" value={productId} />
      <div className={styles.row}>
        <input
          name="change"
          type="number"
          step={1}
          required
          aria-label={ADMIN_PRODUCT_LABELS.changeNamed(productName)}
          placeholder={ADMIN_PRODUCT_LABELS.change}
          className={styles.input}
        />
        <button type="submit" className={adminStyles.secondary} disabled={isPending}>
          {ADMIN_PRODUCT_LABELS.addStock}
        </button>
      </div>
      <FormError message={state.error} />
      <p role="status" className={state.done ? adminStyles.muted : undefined}>
        {state.done}
      </p>
    </form>
  );
}
