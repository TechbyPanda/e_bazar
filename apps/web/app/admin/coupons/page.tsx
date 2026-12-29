import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { CouponTable } from "@/features/discounts/components/CouponTable/CouponTable";
import { COUPON_LABELS } from "@/features/discounts/discounts.constants";

export const generateMetadata = () => getAdminMetadata(COUPON_LABELS.title);

export default async function AdminCouponsPage({ searchParams }: PageProps<"/admin/coupons">) {
  await requireAdminPage(ROUTES.adminCoupons);
  const { created } = await searchParams;

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>{COUPON_LABELS.title}</h1>
        <Link href={ROUTES.adminNewCoupon} className={styles.primary}>
          {COUPON_LABELS.add}
        </Link>
      </div>
      {created && (
        <p role="status" className={styles.done}>
          {COUPON_LABELS.created}
        </p>
      )}
      <p className={styles.muted}>{COUPON_LABELS.intro}</p>
      <Suspense fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <CouponTable />
      </Suspense>
    </main>
  );
}
