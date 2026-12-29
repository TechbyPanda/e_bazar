import { ROUTES } from "@/constants/routes";
import styles from "@/features/admin/styles/admin.module.css";
import { getAdminMetadata } from "@/features/admin/utils/getAdminMetadata";
import { requireAdminPage } from "@/features/auth/auth.service";
import { GiftCardForm } from "@/features/giftCards/components/GiftCardForm/GiftCardForm";
import { GIFT_CARD_LABELS } from "@/features/giftCards/giftCards.constants";

export const generateMetadata = () => getAdminMetadata(GIFT_CARD_LABELS.add);

export default async function NewGiftCardPage() {
  await requireAdminPage(ROUTES.adminNewGiftCard);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{GIFT_CARD_LABELS.add}</h1>
      <GiftCardForm />
    </main>
  );
}
