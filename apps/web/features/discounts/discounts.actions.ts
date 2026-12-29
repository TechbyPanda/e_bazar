"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import type { RowActionState } from "@/features/admin/admin.types";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import {
  applyCoupon,
  createCoupon,
  removeCoupon,
  setCouponActive,
} from "@/features/discounts/discounts.service";
import type {
  CouponFormState,
  CouponFormValues,
  DiscountBoxState,
  RemoveDiscountState,
} from "@/features/discounts/discounts.types";
import { COUPON_CODE_MAX_LENGTH } from "@/features/discounts/discounts.constants";
import { parseCouponForm } from "@/features/discounts/utils/parseCouponForm";
import { applyGiftCard, removeGiftCard } from "@/features/giftCards/giftCards.service";
import { redirectIfNoWalkIn } from "@/features/walkIns/utils/redirectIfNoWalkIn";
import { GraphqlRequestError } from "@/lib/graphql";
import { toErrorMessage } from "@/lib/toErrorMessage";

export async function applyCodeAction(
  _previous: DiscountBoxState,
  formData: FormData,
): Promise<DiscountBoxState> {
  const code = String(formData.get("code")).trim().toUpperCase();
  // One box for both: a gift card's code is longer than any coupon's, even when a character is missing.
  const isGiftCard = code.replace(/[\s-]/g, "").length > COUPON_CODE_MAX_LENGTH;
  try {
    if (isGiftCard) await applyGiftCard(code);
    else await applyCoupon(code, formData.get("replaceMain") === "true");
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.cart);
    redirectIfNoWalkIn(error, ROUTES.cart);
    const replaces = error instanceof GraphqlRequestError && error.code === "COUPON_NOT_COMBINABLE";
    return { error: toErrorMessage(error), code, replaces };
  }
  revalidatePath(ROUTES.cart);
  return { error: null, code: "", replaces: false };
}

// What to remove is bound by the page: a coupon by its code, a gift card by its id.
export async function removeDiscountAction(
  target: { couponCode: string } | { giftCardId: string },
  _previous: RemoveDiscountState,
): Promise<RemoveDiscountState> {
  try {
    if ("couponCode" in target) await removeCoupon(target.couponCode);
    else await removeGiftCard(target.giftCardId);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.cart);
    redirectIfNoWalkIn(error, ROUTES.cart);
    return { error: toErrorMessage(error) };
  }
  revalidatePath(ROUTES.cart);
  return { error: null };
}

// The API checks the admin role on the ones below; an action can be called without opening the page.

function readCouponForm(formData: FormData): CouponFormValues {
  const read = (field: keyof CouponFormValues) => String(formData.get(field) ?? "");
  return {
    code: read("code"),
    kind: read("kind"),
    type: read("type"),
    value: read("value"),
    maxDiscount: read("maxDiscount"),
    minOrder: read("minOrder"),
    startsOn: read("startsOn"),
    endsOn: read("endsOn"),
    maxUses: read("maxUses"),
  };
}

export async function createCouponAction(
  _previous: CouponFormState,
  formData: FormData,
): Promise<CouponFormState> {
  const values = readCouponForm(formData);
  const { input, fieldErrors } = parseCouponForm(values);
  if (!input) return { error: null, fieldErrors, values };
  try {
    await createCoupon(input);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminNewCoupon);
    return { error: toErrorMessage(error), fieldErrors: {}, values };
  }
  revalidatePath(ROUTES.adminCoupons);
  redirect(`${ROUTES.adminCoupons}?created=1`);
}

export async function setCouponActiveAction(
  _previous: RowActionState,
  formData: FormData,
): Promise<RowActionState> {
  try {
    await setCouponActive(String(formData.get("id")), formData.get("isActive") === "true");
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminCoupons);
    return { error: toErrorMessage(error), done: null };
  }
  revalidatePath(ROUTES.adminCoupons);
  return { error: null, done: null };
}
