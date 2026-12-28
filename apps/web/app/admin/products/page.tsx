import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS, ADMIN_PRODUCT_LABELS } from "@/features/admin/admin.constants";
import { AdminSearch } from "@/features/admin/components/AdminSearch/AdminSearch";
import { ProductTable } from "@/features/admin/components/ProductTable/ProductTable";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { parsePageParam } from "@/features/products/utils/parsePageParam";
import { parseSearchParam } from "@/features/products/utils/parseSearchParam";

export const generateMetadata = () => getAdminMetadata(ADMIN_LABELS.products);

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  // Before anything streams, so a customer gets a real 404 (no loading.tsx here for the same reason).
  await requireAdminPage(ROUTES.adminProducts);
  const { page: pageParam, q, saved } = await searchParams;
  const page = parsePageParam(pageParam);
  const search = parseSearchParam(q);

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>{ADMIN_LABELS.products}</h1>
        <Link href={ROUTES.adminNewProduct} className={styles.primary}>
          {ADMIN_PRODUCT_LABELS.add}
        </Link>
      </div>
      {saved && (
        <p role="status" className={styles.done}>
          {ADMIN_PRODUCT_LABELS.saved}
        </p>
      )}
      <AdminSearch search={search} />
      <Suspense key={`${search}-${page}`} fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <ProductTable page={page} search={search} />
      </Suspense>
    </main>
  );
}
