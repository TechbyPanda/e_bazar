import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { GiftCardTable } from "@/features/giftCards/components/GiftCardTable/GiftCardTable";
import { GIFT_CARD_LABELS } from "@/features/giftCards/giftCards.constants";

export const generateMetadata = () => getAdminMetadata(GIFT_CARD_LABELS.title);

export default async function AdminGiftCardsPage() {
  await requireAdminPage(ROUTES.adminGiftCards);

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>{GIFT_CARD_LABELS.title}</h1>
        <Link href={ROUTES.adminNewGiftCard} className={styles.primary}>
          {GIFT_CARD_LABELS.add}
        </Link>
      </div>
      <p className={styles.muted}>{GIFT_CARD_LABELS.intro}</p>
      <Suspense fallback={<p>{ADMIN_LABELS.loading}</p>}>
        <GiftCardTable />
      </Suspense>
    </main>
  );
}
