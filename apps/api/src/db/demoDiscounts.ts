import type { CouponKind } from "#modules/coupons/coupons.constants";

const DAY_MS = 24 * 60 * 60 * 1000;

type DemoCoupon = {
  code: string;
  kind: CouponKind;
  percent?: number;
  amountPaise?: number;
  maxDiscountPaise?: number;
  minOrderPaise?: number;
  endsAt?: Date;
  maxUses?: number;
  usedCount?: number;
};

// The coupon some demo orders used.
export const DEMO_ORDER_COUPON = { code: "WELCOME10", percent: 10 };

/** One of each kind, and two that no longer work, to show what that looks like. */
export function buildDemoCoupons(now: Date): DemoCoupon[] {
  return [
    { ...DEMO_ORDER_COUPON, kind: "MAIN" },
    {
      code: "FESTIVE20",
      kind: "MAIN",
      percent: 20,
      maxDiscountPaise: 500_00,
      minOrderPaise: 999_00,
    },
    { code: "FLAT300", kind: "MAIN", amountPaise: 300_00, minOrderPaise: 1_499_00 },
    { code: "EXTRA5", kind: "EXTRA", percent: 5 },
    { code: "SAVE50", kind: "EXTRA", amountPaise: 50_00, minOrderPaise: 499_00 },
    { code: "DIWALI25", kind: "MAIN", percent: 25, endsAt: new Date(now.getTime() - 30 * DAY_MS) },
    { code: "FIRST100", kind: "EXTRA", amountPaise: 100_00, maxUses: 100, usedCount: 100 },
  ];
}

/** Their codes are public, because this is only a demo: real codes are random and shown once. */
export const DEMO_GIFT_CARDS = [
  { _id: "00000000000000000000f001", code: "DEMO-GIFT-CARD-0500", amountPaise: 500_00 },
  {
    _id: "00000000000000000000f002",
    code: "ASHA-GIFT-CARD-0100",
    amountPaise: 100_00,
    customerEmail: "asha@example.com",
  },
];
