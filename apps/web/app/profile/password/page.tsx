import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import { requireSignIn } from "@/features/auth/auth.service";
import { ChangePasswordForm } from "@/features/auth/components/ChangePasswordForm/ChangePasswordForm";

export const metadata: Metadata = { title: AUTH_LABELS.changePassword };

export default async function ChangePasswordPage() {
  const user = await requireSignIn(ROUTES.changePassword);
  if (user.role === "STORE_STAFF") redirect(ROUTES.profile);
  return (
    <main>
      <ChangePasswordForm email={user.email} />
    </main>
  );
}
