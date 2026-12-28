import { AdminNav } from "@/features/admin/components/AdminNav/AdminNav";
import { findCurrentUser } from "@/features/auth/auth.service";

// Only adds the menu, and only for an admin. A layout doesn't run again on every navigation, so each page calls
// requireAdminPage itself.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await findCurrentUser();
  return (
    <>
      {user?.role === "ADMIN" && <AdminNav />}
      {children}
    </>
  );
}
