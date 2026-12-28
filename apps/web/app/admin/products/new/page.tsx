import { ROUTES } from "@/constants/routes";
import { ADMIN_PRODUCT_LABELS } from "@/features/admin/admin.constants";
import { ProductForm } from "@/features/admin/components/ProductForm/ProductForm";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";

export const generateMetadata = () => getAdminMetadata(ADMIN_PRODUCT_LABELS.add);

export default async function NewProductPage() {
  await requireAdminPage(ROUTES.adminNewProduct);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{ADMIN_PRODUCT_LABELS.add}</h1>
      <ProductForm />
    </main>
  );
}
