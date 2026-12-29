"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import type { RowActionState } from "@/features/admin/admin.types";
import { parsePrice } from "@/features/admin/utils/parseProductForm";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { getDayEnd } from "@/features/discounts/utils/indianDay";
import {
  AMOUNT_ERROR,
  MAX_GIFT_CARD_PAISE,
  MIN_GIFT_CARD_PAISE,
} from "@/features/giftCards/giftCards.constants";
import { createGiftCard, setGiftCardActive } from "@/features/giftCards/giftCards.service";
import type { GiftCardFormState } from "@/features/giftCards/giftCards.types";
import { toErrorMessage } from "@/lib/toErrorMessage";

// The API checks the admin role; an action can be called without opening the page.

export async function createGiftCardAction(
  _previous: GiftCardFormState,
  formData: FormData,
): Promise<GiftCardFormState> {
  const values = {
    amount: String(formData.get("amount")),
    customerEmail: String(formData.get("customerEmail")).trim(),
    endsOn: String(formData.get("endsOn")),
  };
  const amountPaise = parsePrice(values.amount);
  if (
    amountPaise === null ||
    amountPaise < MIN_GIFT_CARD_PAISE ||
    amountPaise > MAX_GIFT_CARD_PAISE
  ) {
    return { error: null, amountError: AMOUNT_ERROR, values, created: null };
  }
  const customerEmail = values.customerEmail || null;
  const expiresAt = values.endsOn ? getDayEnd(values.endsOn) : null;
  let code: string;
  try {
    code = await createGiftCard({ amountPaise, customerEmail, expiresAt });
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminNewGiftCard);
    return { error: toErrorMessage(error), amountError: null, values, created: null };
  }
  revalidatePath(ROUTES.adminGiftCards);
  return {
    error: null,
    amountError: null,
    values,
    created: { code, amountPaise, customerEmail },
  };
}

export async function setGiftCardActiveAction(
  _previous: RowActionState,
  formData: FormData,
): Promise<RowActionState> {
  try {
    await setGiftCardActive(String(formData.get("id")), formData.get("isActive") === "true");
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminGiftCards);
    return { error: toErrorMessage(error), done: null };
  }
  revalidatePath(ROUTES.adminGiftCards);
  return { error: null, done: null };
}
