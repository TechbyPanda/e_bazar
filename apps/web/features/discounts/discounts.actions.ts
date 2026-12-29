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
import { parseCouponForm } from "@/features/discounts/utils/parseCouponForm";
import { redirectIfNoWalkIn } from "@/features/walkIns/utils/redirectIfNoWalkIn";
import { GraphqlRequestError } from "@/lib/graphql";
import { toErrorMessage } from "@/lib/toErrorMessage";

export async function applyCodeAction(
  _previous: DiscountBoxState,
  formData: FormData,
): Promise<DiscountBoxState> {
  const code = String(formData.get("code")).trim().toUpperCase();
  try {
    await applyCoupon(code, formData.get("replaceMain") === "true");
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.cart);
    redirectIfNoWalkIn(error, ROUTES.cart);
    const replaces = error instanceof GraphqlRequestError && error.code === "COUPON_NOT_COMBINABLE";
    return { error: toErrorMessage(error), code, replaces };
  }
  revalidatePath(ROUTES.cart);
  return { error: null, code: "", replaces: false };
}

export async function removeCouponAction(
  code: string,
  _previous: RemoveDiscountState,
): Promise<RemoveDiscountState> {
  try {
    await removeCoupon(code);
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
