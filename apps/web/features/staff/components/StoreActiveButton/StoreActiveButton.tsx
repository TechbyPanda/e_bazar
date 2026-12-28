"use client";

import { useActionState, type FormEvent } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import type { RowActionState } from "@/features/admin/admin.types";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { setStoreActiveAction } from "@/features/staff/staff.actions";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import type { AdminStore } from "@/features/staff/staff.types";

const INITIAL_STATE: RowActionState = { error: null, done: null };

export function StoreActiveButton({
  store,
}: {
  store: Pick<AdminStore, "id" | "name" | "isActive">;
}) {
  const [state, formAction, isPending] = useActionState(setStoreActiveAction, INITIAL_STATE);

  // Turning off stops people in the middle of their work, so it asks first.
  function confirmTurnOff(event: FormEvent) {
    if (store.isActive && !window.confirm(LABELS.confirmOff(store.name))) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={confirmTurnOff}>
      <input type="hidden" name="id" value={store.id} />
      <input type="hidden" name="isActive" value={String(!store.isActive)} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={
          store.isActive ? LABELS.turnOffNamed(store.name) : LABELS.turnOnNamed(store.name)
        }
        className={adminStyles.secondary}
      >
        {store.isActive ? LABELS.turnOff : LABELS.turnOn}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
