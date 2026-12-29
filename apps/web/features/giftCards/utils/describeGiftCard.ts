import { getLastMoment } from "@/features/discounts/utils/indianDay";
import { GIFT_CARD_LABELS as LABELS } from "@/features/giftCards/giftCards.constants";
import type { GiftCard } from "@/features/giftCards/giftCards.types";
import { formatDate } from "@/lib/formatDate";

/** "Always" or "Until 31 Dec 2026". */
export function describeEnd(expiresAt: string | null): string {
  return expiresAt ? LABELS.until(formatDate(getLastMoment(expiresAt))) : LABELS.always;
}

export function describeStatus(
  card: Pick<GiftCard, "isActive" | "balancePaise" | "expiresAt">,
  now: Date,
): string {
  if (!card.isActive) return LABELS.off;
  if (card.balancePaise === 0) return LABELS.spent;
  if (card.expiresAt && Date.parse(card.expiresAt) <= now.getTime()) return LABELS.ended;
  return LABELS.on;
}
