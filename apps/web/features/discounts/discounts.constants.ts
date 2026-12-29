export const DISCOUNT_LABELS = {
  code: "Coupon or gift card",
  apply: "Apply",
  applying: "Applying…",
  replace: (code: string) => `Use ${code} instead`,
  subtotal: "Subtotal",
  coupon: (code: string) => `Coupon ${code}`,
  notApplied: "Not applied",
  giftCard: (last4: string) => `Gift card ending in ${last4}`,
  total: "Total",
  toPay: "To pay",
  remove: "Remove",
  removeGiftCard: (last4: string) => `Remove gift card ending in ${last4}`,
  removeNamed: (code: string) => `Remove coupon ${code}`,
} as const;

// Same limits as the API (coupons.constants.ts there).
export const MAX_DISCOUNT_PERCENT = 50;
export const COUPON_CODE_MAX_LENGTH = 12;

export const COUPON_LABELS = {
  title: "Coupons",
  add: "Add coupon",
  intro: `An order takes one main coupon and up to three extra ones. Together they never take off more than ${MAX_DISCOUNT_PERCENT}%.`,
  empty: "No coupons yet. Add the first one.",
  created: "Coupon added. Shoppers can use it in the cart.",
  code: "Code",
  codeHint: "3 to 12 letters or digits, such as DIWALI20.",
  kind: "Kind",
  kinds: { MAIN: "Main", EXTRA: "Extra" },
  kindChoices: { MAIN: "Main: only one per order", EXTRA: "Extra: can be combined" },
  type: "Takes off",
  types: { percent: "A percentage (%)", amount: "An amount in ₹" },
  value: "How much",
  valueHint: "Such as 20 for 20%, or 100 for ₹100.",
  discount: "Discount",
  maxDiscount: "At most, in ₹ (optional)",
  maxDiscountHint: "Such as 500, so 20% never takes off more than ₹500.",
  minOrder: "Smallest order, in ₹ (optional)",
  startsOn: "First day (optional)",
  endsOn: "Last day (optional)",
  maxUses: "Number of uses (optional)",
  maxUsesHint: "Leave empty for no limit.",
  valid: "Valid",
  used: "Used",
  status: "Status",
  on: "On",
  off: "Turned off",
  ended: "Ended",
  usedUp: "Used up",
  ordersFrom: (price: string) => `Orders from ${price}`,
  usedOf: (used: number, max: number) => `${used} of ${max}`,
  save: "Add coupon",
  saving: "Adding…",
  cancel: "Cancel",
  turnOff: "Turn off",
  turnOn: "Turn on",
  // Start with the visible words, so voice control finds the buttons too.
  turnOffNamed: (name: string) => `Turn off ${name}`,
  turnOnNamed: (name: string) => `Turn on ${name}`,
} as const;

export const COUPON_FORM_ERRORS = {
  code: "Use 3 to 12 letters or digits, without spaces.",
  percent: `Enter a whole number from 1 to ${MAX_DISCOUNT_PERCENT}.`,
  rupees: "Enter an amount from ₹0.01 to ₹1,00,000.",
  maxUses: "Enter a whole number from 1 to 10,00,000.",
  endsOn: "The last day can't be before the first day.",
} as const;
