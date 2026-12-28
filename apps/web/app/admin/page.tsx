import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import { Overview } from "@/features/admin/components/Overview/Overview";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";

export const generateMetadata = () => getAdminMetadata(ADMIN_LABELS.overview);

export default async function AdminPage() {
  await requireAdminPage(ROUTES.admin);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{ADMIN_LABELS.overview}</h1>
      <Suspense fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <Overview />
      </Suspense>
    </main>
  );
}
