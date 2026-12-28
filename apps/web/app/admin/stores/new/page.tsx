import { ROUTES } from "@/constants/routes";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { StaffForm } from "@/features/staff/components/StaffForm/StaffForm";
import { STAFF_FORMS } from "@/features/staff/staff.constants";

export const generateMetadata = () => getAdminMetadata(STAFF_FORMS.store.title);

export default async function NewStorePage() {
  await requireAdminPage(ROUTES.adminNewStore);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{STAFF_FORMS.store.title}</h1>
      <StaffForm kind="store" />
    </main>
  );
}
