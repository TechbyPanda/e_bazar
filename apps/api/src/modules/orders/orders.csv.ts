import type { Order } from "./orders.repository.ts";

// Without it, Excel reads the file in an old encoding and breaks ₹ and Hindi.
const UTF8_MARK = "\uFEFF";
// A cell that starts with one of these runs as a formula when the file is opened. Shoppers type names and addresses,
// so one of them could make the admin's Excel do something.
const FORMULA_START = /^[=+\-@]/;

const DATE = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const COLUMNS = [
  "Order id",
  "Date (India)",
  "Status",
  "Placed in",
  "Customer",
  "Phone",
  "Address",
  "Items",
  "Subtotal (₹)",
  "Coupons",
  "Discount (₹)",
  "Total (₹)",
  "Paid with gift cards (₹)",
  "Left to pay (₹)",
  "Payment",
  "Payment status",
];

/** One cell. Line breaks become spaces, so every order stays on one line. */
export function toCsvCell(value: string): string {
  const text = value.replace(/[\r\n]+/g, " ").trim();
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return /[",;]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

function toCsvRow(cells: string[]): string {
  return `${cells.map(toCsvCell).join(",")}\r\n`;
}

// "1499.00", without ₹ and commas, so Excel can add it up.
const toRupees = (paise: number) => (paise / 100).toFixed(2);

export const CSV_HEADER = UTF8_MARK + toCsvRow(COLUMNS);

/** storeName: null for an online order. */
export function toOrderCsvRow(order: Order, storeName: string | null): string {
  return toCsvRow([
    order.id,
    DATE.format(order.createdAt),
    order.status,
    storeName ?? "Online",
    order.name,
    order.phone,
    order.address ?? "",
    order.items.map((item) => `${item.quantity} × ${item.name}`).join("; "),
    toRupees(order.subtotalPaise),
    order.discounts.map(({ code }) => code).join("; "),
    toRupees(order.subtotalPaise - order.totalPaise),
    toRupees(order.totalPaise),
    toRupees(order.totalPaise - order.payablePaise),
    toRupees(order.payablePaise),
    order.paymentMethod,
    order.paymentStatus,
  ]);
}
