"use client";

import { useState } from "react";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import type { StaffAccount } from "@/features/staff/staff.types";
import { ResetPasswordDialog } from "./ResetPasswordDialog";

export function ResetPasswordButton({
  account,
}: {
  account: Pick<StaffAccount, "id" | "name" | "email">;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // The dialog exists only while it is open, so closing it also forgets the password.
  return (
    <>
      <button
        type="button"
        className={adminStyles.secondary}
        aria-label={LABELS.resetPasswordNamed(account.name)}
        onClick={() => setIsOpen(true)}
      >
        {LABELS.resetPassword}
      </button>
      {isOpen && <ResetPasswordDialog account={account} onClose={() => setIsOpen(false)} />}
    </>
  );
}
