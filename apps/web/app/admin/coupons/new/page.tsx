import { ROUTES } from "@/constants/routes";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { CouponForm } from "@/features/discounts/components/CouponForm/CouponForm";
import { COUPON_LABELS } from "@/features/discounts/discounts.constants";

export const generateMetadata = () => getAdminMetadata(COUPON_LABELS.add);

export default async function NewCouponPage() {
  await requireAdminPage(ROUTES.adminNewCoupon);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{COUPON_LABELS.add}</h1>
      <CouponForm />
    </main>
  );
}
