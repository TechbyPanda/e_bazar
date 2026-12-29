export type CartDiscount = {
  code: string;
  amountPaise: number;
  /** Why the coupon takes nothing off right now; null when it works. */
  problem: string | null;
};

// The sum under a cart or an order.
export type Totals = {
  /** Before discounts. */
  subtotalPaise: number;
  discounts: (Omit<CartDiscount, "problem"> & { problem?: string | null })[];
  /** After discounts. */
  totalPaise: number;
  /** What each gift card pays of the total. */
  giftCards: { id: string; last4: string; amountPaise: number; problem?: string | null }[];
  /** What is left to pay after the gift cards. */
  payablePaise: number;
};

// What the box in the cart hands back. `replaces`: the code to send again when the shopper agrees to swap it for the
// main coupon they have.
export type DiscountBoxState = { error: string | null; code: string; replaces: boolean };

export type RemoveDiscountState = { error: string | null };

export type CouponKind = "MAIN" | "EXTRA";

export type Coupon = {
  id: string;
  code: string;
  kind: CouponKind;
  /** Either percent or amountPaise is set. */
  percent: number | null;
  amountPaise: number | null;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  /** ISO 8601, UTC. */
  startsAt: string | null;
  endsAt: string | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
};

export type CouponInput = Omit<Coupon, "id" | "usedCount" | "isActive">;

export type CouponField =
  | "code"
  | "kind"
  | "type"
  | "value"
  | "maxDiscount"
  | "minOrder"
  | "startsOn"
  | "endsOn"
  | "maxUses";

// The coupon form exactly as typed, so a failed save can show it again.
export type CouponFormValues = Record<CouponField, string>;
export type CouponFieldErrors = Partial<Record<CouponField, string>>;

export type CouponFormState = {
  error: string | null;
  fieldErrors: CouponFieldErrors;
  values: CouponFormValues;
};
