import { notFound } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { ADMIN_PRODUCT_LABELS } from "@/features/admin/admin.constants";
import { getAdminProduct } from "@/features/admin/admin.service";
import { ProductForm } from "@/features/admin/components/ProductForm/ProductForm";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";

export const generateMetadata = () => getAdminMetadata(ADMIN_PRODUCT_LABELS.editTitle);

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  await requireAdminPage(ROUTES.adminProduct(id));
  const product = await getAdminProduct(id);
  if (!product) notFound();

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{ADMIN_PRODUCT_LABELS.editTitle}</h1>
      <ProductForm product={product} />
    </main>
  );
}
