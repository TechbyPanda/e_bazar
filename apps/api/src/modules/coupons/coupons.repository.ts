import type { Types } from "mongoose";
import { isDuplicateKeyError } from "#errors/isDuplicateKeyError";
import type { CouponKind } from "./coupons.constants.ts";
import { CouponModel, type CouponFields } from "./coupons.model.ts";

export type Coupon = {
  id: string;
  code: string;
  kind: CouponKind;
  /** Either percent or amountPaise is set, never both. */
  percent: number | null;
  amountPaise: number | null;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  startsAt: Date | null;
  endsAt: Date | null;
  /** null: no limit. */
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
};

export type NewCoupon = Omit<Coupon, "id" | "usedCount" | "isActive">;

function toCoupon(doc: Omit<CouponFields, "createdAt" | "updatedAt"> & { _id: Types.ObjectId }) {
  return {
    id: doc._id.toString(),
    code: doc.code,
    kind: doc.kind,
    percent: doc.percent ?? null,
    amountPaise: doc.amountPaise ?? null,
    maxDiscountPaise: doc.maxDiscountPaise ?? null,
    minOrderPaise: doc.minOrderPaise,
    startsAt: doc.startsAt ?? null,
    endsAt: doc.endsAt ?? null,
    maxUses: doc.maxUses ?? null,
    usedCount: doc.usedCount,
    isActive: doc.isActive,
  } satisfies Coupon;
}

// LATER: pages, once there are hundreds.
export async function listCoupons(): Promise<Coupon[]> {
  return (await CouponModel.find().sort({ createdAt: -1, _id: -1 }).lean()).map(toCoupon);
}

export async function findCouponsByCodes(codes: string[]): Promise<Coupon[]> {
  return (await CouponModel.find({ code: { $in: codes } }).lean()).map(toCoupon);
}

// null: the code is taken.
export async function createCoupon(coupon: NewCoupon): Promise<Coupon | null> {
  try {
    return toCoupon((await CouponModel.create(coupon)).toObject());
  } catch (error) {
    if (isDuplicateKeyError(error)) return null;
    throw error;
  }
}

export async function setCouponActive(id: string, isActive: boolean): Promise<Coupon | null> {
  const doc = await CouponModel.findByIdAndUpdate(
    id,
    { $set: { isActive } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toCoupon(doc) : null;
}

// Atomic: counts one use only if one is left. false = used up or turned off (nothing changed).
export async function claimCouponUse(code: string): Promise<boolean> {
  const result = await CouponModel.updateOne(
    {
      code,
      isActive: true,
      $or: [{ maxUses: null }, { $expr: { $lt: ["$usedCount", "$maxUses"] } }],
    },
    { $inc: { usedCount: 1 } },
  );
  return result.modifiedCount === 1;
}

export async function returnCouponUse(code: string): Promise<void> {
  await CouponModel.updateOne({ code, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
}
