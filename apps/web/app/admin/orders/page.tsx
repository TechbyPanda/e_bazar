import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import { OrderFilter } from "@/features/admin/components/OrderFilter/OrderFilter";
import { OrderTable } from "@/features/admin/components/OrderTable/OrderTable";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { parseStatusParam } from "@/features/admin/utils/parseStatusParam";
import { requireAdminPage } from "@/features/auth/auth.service";
import { parsePageParam } from "@/features/products/utils/parsePageParam";

export const generateMetadata = () => getAdminMetadata(ADMIN_LABELS.orders);

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdminPage(ROUTES.adminOrders);
  const { page: pageParam, status: statusParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const status = parseStatusParam(statusParam);

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{ADMIN_LABELS.orders}</h1>
      <OrderFilter status={status} />
      <Suspense key={`${status}-${page}`} fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <OrderTable page={page} status={status} />
      </Suspense>
    </main>
  );
}
