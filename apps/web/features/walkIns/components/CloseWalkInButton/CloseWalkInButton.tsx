"use client";

import { useActionState, type FormEvent } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { closeWalkInAction } from "@/features/walkIns/walkIns.actions";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn, WalkInActionState } from "@/features/walkIns/walkIns.types";

const INITIAL_STATE: WalkInActionState = { error: null };

export function CloseWalkInButton({ walkIn }: { walkIn: Pick<WalkIn, "id" | "name"> }) {
  const [state, formAction, isPending] = useActionState(closeWalkInAction, INITIAL_STATE);

  function confirmClose(event: FormEvent) {
    if (!window.confirm(LABELS.confirmClose(walkIn.name))) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={confirmClose}>
      <input type="hidden" name="id" value={walkIn.id} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={LABELS.closeNamed(walkIn.name)}
        className={adminStyles.secondary}
      >
        {LABELS.close}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
