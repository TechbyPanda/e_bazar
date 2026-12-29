import { ROUTES } from "@/constants/routes";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { AccountForm } from "@/features/staff/components/AccountForm/AccountForm";
import { ACCOUNT_FORMS } from "@/features/staff/staff.constants";

export const generateMetadata = () => getAdminMetadata(ACCOUNT_FORMS.analyst.title);

export default async function NewAnalystPage() {
  await requireAdminPage(ROUTES.adminNewAnalyst);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{ACCOUNT_FORMS.analyst.title}</h1>
      <AccountForm kind="analyst" />
    </main>
  );
}
