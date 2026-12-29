import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import { CustomerTable } from "@/features/admin/components/CustomerTable/CustomerTable";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { parsePageParam } from "@/features/products/utils/parsePageParam";
import { STAFF_LABELS } from "@/features/staff/staff.constants";

export const generateMetadata = () => getAdminMetadata(ADMIN_LABELS.customers);

export default async function AdminCustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  await requireAdminPage(ROUTES.adminCustomers);
  const page = parsePageParam((await searchParams).page);

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>{ADMIN_LABELS.customers}</h1>
        <Link href={ROUTES.adminNewCustomer} className={styles.primary}>
          {STAFF_LABELS.addCustomer}
        </Link>
      </div>
      <Suspense key={page} fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <CustomerTable page={page} />
      </Suspense>
    </main>
  );
}
