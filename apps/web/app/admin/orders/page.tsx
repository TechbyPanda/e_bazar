import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import { ExportOrdersButton } from "@/features/admin/components/ExportOrders/ExportOrdersButton";
import { OrderFilter } from "@/features/admin/components/OrderFilter/OrderFilter";
import { OrderTable } from "@/features/admin/components/OrderTable/OrderTable";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { parseSourceParam } from "@/features/admin/utils/parseSourceParam";
import { parseStatusParam } from "@/features/admin/utils/parseStatusParam";
import { requireAdminPage } from "@/features/auth/auth.service";
import { parsePageParam } from "@/features/products/utils/parsePageParam";

export const generateMetadata = () => getAdminMetadata(ADMIN_LABELS.orders);

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdminPage(ROUTES.adminOrders);
  const params = await searchParams;
  const page = parsePageParam(params.page);
  const status = parseStatusParam(params.status);
  const source = parseSourceParam(params.source);

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>{ADMIN_LABELS.orders}</h1>
        {/* Outside the table's Suspense, which starts anew on every page: an export goes on while the admin looks around. */}
        <Suspense>
          <ExportOrdersButton status={status} source={source} />
        </Suspense>
      </div>
      <OrderFilter status={status} source={source} />
      <Suspense key={`${status}-${source}-${page}`} fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <OrderTable page={page} status={status} source={source} />
      </Suspense>
    </main>
  );
}
