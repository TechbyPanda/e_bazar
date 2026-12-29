import { model, Schema, type InferSchemaType } from "mongoose";
import { COUPON_KINDS } from "./coupons.constants.ts";

const couponSchema = new Schema(
  {
    // In capitals; what shoppers type is turned into capitals too.
    code: { type: String, required: true, unique: true },
    kind: { type: String, enum: COUPON_KINDS, required: true },
    // Exactly one of these two is set; the validator checks it.
    percent: { type: Number },
    amountPaise: { type: Number },
    // Only with percent: the most it takes off.
    maxDiscountPaise: { type: Number },
    minOrderPaise: { type: Number, required: true, default: 0 },
    startsAt: { type: Date },
    endsAt: { type: Date },
    // Missing: no limit.
    maxUses: { type: Number },
    usedCount: { type: Number, required: true, default: 0 },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

export type CouponFields = InferSchemaType<typeof couponSchema>;

export const CouponModel = model("Coupon", couponSchema);
