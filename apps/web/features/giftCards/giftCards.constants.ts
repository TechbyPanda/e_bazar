// Same limits as the API (giftCards.constants.ts there).
export const MIN_GIFT_CARD_PAISE = 100;
export const MAX_GIFT_CARD_PAISE = 10_00_000;

export const GIFT_CARD_LABELS = {
  title: "Gift cards",
  add: "Add gift card",
  intro: "A gift card pays like money, in parts if needed. What isn't spent stays on the card.",
  empty: "No gift cards yet. Add the first one.",
  card: "Card",
  ending: (last4: string) => `Ends in ${last4}`,
  worksFor: "Works for",
  anyone: "Anyone with the code",
  amount: "Amount",
  amountInput: "Amount, in ₹",
  amountHint: "Such as 100.",
  left: "Left",
  customerEmail: "Customer's email (optional)",
  customerEmailHint: "Only this customer can use it, on the website. Empty: anyone with the code.",
  endsOn: "Last day (optional)",
  valid: "Valid",
  always: "Always",
  until: (date: string) => `Until ${date}`,
  status: "Status",
  on: "On",
  off: "Turned off",
  ended: "Ended",
  spent: "Spent",
  save: "Add gift card",
  saving: "Adding…",
  cancel: "Cancel",
  created: (price: string) => `The ${price} gift card is ready.`,
  code: "Code",
  showOnce:
    "Copy the code now and send it: it can't be shown again. If it gets lost, turn the card off.",
  copyCode: "Copy code",
  done: "Done",
} as const;

export const AMOUNT_ERROR = "Enter an amount from ₹1 to ₹10,000.";
