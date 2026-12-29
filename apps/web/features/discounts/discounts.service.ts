import type { Coupon, CouponInput } from "@/features/discounts/discounts.types";
import { postGraphql } from "@/lib/graphql";

const APPLY_COUPON_MUTATION =
  "mutation ApplyCoupon($code: String!, $replaceMain: Boolean) { applyCoupon(code: $code, replaceMain: $replaceMain) { totalPaise } }";
const REMOVE_COUPON_MUTATION =
  "mutation RemoveCoupon($code: String!) { removeCoupon(code: $code) { totalPaise } }";

// The API refuses these unless the signed-in user is an admin.
const COUPONS_QUERY =
  "query Coupons { coupons { id code kind percent amountPaise maxDiscountPaise minOrderPaise startsAt endsAt maxUses usedCount isActive } }";
const CREATE_COUPON_MUTATION =
  "mutation CreateCoupon($input: CouponInput!) { createCoupon(input: $input) { id } }";
const SET_COUPON_ACTIVE_MUTATION =
  "mutation SetCouponActive($id: ID!, $isActive: Boolean!) { setCouponActive(id: $id, isActive: $isActive) { id } }";

export async function applyCoupon(code: string, replaceMain: boolean): Promise<void> {
  await postGraphql("apply coupon", APPLY_COUPON_MUTATION, { code, replaceMain });
}

export async function removeCoupon(code: string): Promise<void> {
  await postGraphql("remove coupon", REMOVE_COUPON_MUTATION, { code });
}

export async function getCoupons(): Promise<Coupon[]> {
  return (await postGraphql<{ coupons: Coupon[] }>("coupons", COUPONS_QUERY)).coupons;
}

export async function createCoupon(input: CouponInput): Promise<void> {
  await postGraphql("create coupon", CREATE_COUPON_MUTATION, { input });
}

export async function setCouponActive(id: string, isActive: boolean): Promise<void> {
  await postGraphql("set coupon active", SET_COUPON_ACTIVE_MUTATION, { id, isActive });
}
