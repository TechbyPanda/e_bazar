"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { advanceOrderAction } from "@/features/admin/admin.actions";
import { ADMIN_ORDER_LABELS } from "@/features/admin/admin.constants";
import type { AdminOrder } from "@/features/admin/admin.types";
import type { RowActionState } from "@/types/shared.types";
import sharedStyles from "@/styles/shared.module.css";

const INITIAL_STATE: RowActionState = { error: null, done: null };

const NEXT_STATUS = { placed: "shipped", shipped: "delivered", delivered: null } as const;

export function AdvanceOrderButton({
  order,
}: {
  order: Pick<AdminOrder, "id" | "name" | "status">;
}) {
  const [state, formAction, isPending] = useActionState(advanceOrderAction, INITIAL_STATE);
  const next = NEXT_STATUS[order.status];

  if (!next) return <span className={sharedStyles.muted}>{ADMIN_ORDER_LABELS.done}</span>;
  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={order.id} />
      <input type="hidden" name="to" value={next} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={ADMIN_ORDER_LABELS.advanceNamed[next](order.name)}
        className={sharedStyles.secondary}
      >
        {ADMIN_ORDER_LABELS.advance[next]}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
