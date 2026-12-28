import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { AnalystTable } from "@/features/staff/components/AnalystTable/AnalystTable";
import { StoreTable } from "@/features/staff/components/StoreTable/StoreTable";
import { STAFF_LABELS } from "@/features/staff/staff.constants";

export const generateMetadata = () => getAdminMetadata(ADMIN_LABELS.stores);

export default async function AdminStoresPage({ searchParams }: PageProps<"/admin/stores">) {
  await requireAdminPage(ROUTES.adminStores);
  const { created } = await searchParams;

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>{ADMIN_LABELS.stores}</h1>
        <Link href={ROUTES.adminNewStore} className={styles.primary}>
          {STAFF_LABELS.addStore}
        </Link>
      </div>
      {created && (
        <p role="status" className={styles.done}>
          {STAFF_LABELS.created}
        </p>
      )}
      <Suspense fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <StoreTable />
      </Suspense>
      <div className={styles.heading}>
        <h2 className={styles.subtitle}>{STAFF_LABELS.analysts}</h2>
        <Link href={ROUTES.adminNewAnalyst} className={styles.secondary}>
          {STAFF_LABELS.addAnalyst}
        </Link>
      </div>
      <p className={styles.muted}>{STAFF_LABELS.analystsHint}</p>
      <Suspense fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <AnalystTable />
      </Suspense>
    </main>
  );
}
