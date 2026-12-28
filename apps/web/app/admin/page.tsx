import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { requireAdminPage } from "@/features/auth/auth.service";

export default async function AdminPage() {
  await requireAdminPage(ROUTES.admin);
  redirect(ROUTES.adminProducts);
}
