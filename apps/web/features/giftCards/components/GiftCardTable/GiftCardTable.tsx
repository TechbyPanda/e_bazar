import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ActiveButton } from "@/features/discounts/components/ActiveButton/ActiveButton";
import { setGiftCardActiveAction } from "@/features/giftCards/giftCards.actions";
import { GIFT_CARD_LABELS as LABELS } from "@/features/giftCards/giftCards.constants";
import { getGiftCards } from "@/features/giftCards/giftCards.service";
import { describeEnd, describeStatus } from "@/features/giftCards/utils/describeGiftCard";
import { formatPrice } from "@/features/products/utils/formatPrice";

export async function GiftCardTable() {
  const giftCards = await getGiftCards();
  if (giftCards.length === 0) return <p className={adminStyles.muted}>{LABELS.empty}</p>;
  const now = new Date();

  return (
    <table className={adminStyles.table}>
      <thead>
        <tr>
          <th scope="col">{LABELS.card}</th>
          <th scope="col">{LABELS.worksFor}</th>
          <th scope="col">{LABELS.amount}</th>
          <th scope="col">{LABELS.left}</th>
          <th scope="col">{LABELS.valid}</th>
          <th scope="col">{LABELS.status}</th>
          <th scope="col">{ADMIN_LABELS.actions}</th>
        </tr>
      </thead>
      <tbody>
        {giftCards.map((card) => (
          <tr key={card.id}>
            <td data-label={LABELS.card}>{LABELS.ending(card.last4)}</td>
            <td data-label={LABELS.worksFor}>{card.customerEmail ?? LABELS.anyone}</td>
            <td data-label={LABELS.amount}>{formatPrice(card.amountPaise)}</td>
            <td data-label={LABELS.left}>{formatPrice(card.balancePaise)}</td>
            <td data-label={LABELS.valid}>{describeEnd(card.expiresAt)}</td>
            <td data-label={LABELS.status}>{describeStatus(card, now)}</td>
            <td>
              <ActiveButton
                id={card.id}
                name={card.last4}
                isActive={card.isActive}
                action={setGiftCardActiveAction}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
