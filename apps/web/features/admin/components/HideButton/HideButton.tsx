"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { setProductHiddenAction } from "@/features/admin/admin.actions";
import { ADMIN_PRODUCT_LABELS } from "@/features/admin/admin.constants";
import type { AdminProduct, RowActionState } from "@/features/admin/admin.types";
import adminStyles from "@/features/admin/styles/admin.module.css";

const INITIAL_STATE: RowActionState = { error: null, done: null };

// No "are you sure?": Show undoes it.
export function HideButton({
  product,
}: {
  product: Pick<AdminProduct, "id" | "name" | "isHidden">;
}) {
  const [state, formAction, isPending] = useActionState(setProductHiddenAction, INITIAL_STATE);
  const { hide, show, hideNamed, showNamed } = ADMIN_PRODUCT_LABELS;

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={product.id} />
      <input type="hidden" name="isHidden" value={String(!product.isHidden)} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={product.isHidden ? showNamed(product.name) : hideNamed(product.name)}
        className={adminStyles.secondary}
      >
        {product.isHidden ? show : hide}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
