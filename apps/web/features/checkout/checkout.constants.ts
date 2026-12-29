// Same limits as the API (orders.constants.ts there), so the browser stops bad input before sending it.
export const NAME_MAX_LENGTH = 80;
export const ADDRESS_MAX_LENGTH = 300;
export const PHONE_PATTERN = "\\d{10}";

export const CHECKOUT_LABELS = {
  title: "Checkout",
  delivery: "Delivery details",
  name: "Full name",
  phone: "Mobile number (10 digits)",
  address: "Delivery address",
  payment: "Payment",
  cashOnDelivery: "Cash on delivery",
  giftCard: "Gift card, nothing left to pay",
  placeOrder: "Place order",
  placing: "Placing order…",
} as const;
