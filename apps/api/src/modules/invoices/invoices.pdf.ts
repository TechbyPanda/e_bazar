import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";
import { formatPaise } from "#constants/money";
import { SHOP_NAME } from "#constants/shop";
import type { Order } from "#modules/orders/orders.repository";

// Our own font files: the fonts built into every PDF have no ₹. The same path works from src and from dist.
const FONTS = new URL("../../../assets/fonts/", import.meta.url);
const REGULAR = fileURLToPath(new URL("Roboto-Regular.ttf", FONTS));
const BOLD = fileURLToPath(new URL("Roboto-Bold.ttf", FONTS));

const PAGE_MARGIN = 50;
const MUTED = "#5f6368";
const LINE = "#dadce0";
const DATE = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
const PAYMENT = {
  COD: "Cash on delivery",
  COUNTER: "Paid in the store",
  DEMO: "Paid online (demo)",
} as const;

function toBold(text: string) {
  return { text, font: { src: BOLD } };
}

/** The sum under the items: the same lines as on the website. */
export function getInvoiceTotals(
  order: Pick<Order, "subtotalPaise" | "discounts" | "totalPaise" | "giftCards" | "payablePaise">,
): [label: string, amount: string][] {
  const { subtotalPaise, discounts, totalPaise, giftCards, payablePaise } = order;
  return [
    ...(discounts.length > 0 ? [["Subtotal", formatPaise(subtotalPaise)] as [string, string]] : []),
    ...discounts.map(({ code, amountPaise }): [string, string] => [
      `Coupon ${code}`,
      `−${formatPaise(amountPaise)}`,
    ]),
    ["Total", formatPaise(totalPaise)],
    ...giftCards.map(({ last4, amountPaise }): [string, string] => [
      `Gift card ending in ${last4}`,
      `−${formatPaise(amountPaise)}`,
    ]),
    ...(giftCards.length > 0 ? [["To pay", formatPaise(payablePaise)] as [string, string]] : []),
  ];
}

/** An invoice as a PDF file in memory. storeName: null for an online order. */
export async function createInvoicePdf(order: Order, storeName: string | null): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "A4",
    margin: PAGE_MARGIN,
    font: REGULAR,
    info: { Title: `Invoice ${order.id}`, Author: SHOP_NAME },
  });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  doc.font(BOLD).fontSize(20).text(SHOP_NAME);
  doc.fontSize(14).text("Invoice").moveDown(0.5);
  doc.font(REGULAR).fontSize(10).fillColor(MUTED);
  doc.text(`Order id: ${order.id}`);
  doc.text(`Date: ${DATE.format(order.createdAt)}`);
  doc.text(storeName ? `Sold in: ${storeName}` : "Ordered online").moveDown();

  doc.font(BOLD).fillColor("black").text("Customer");
  doc.font(REGULAR).text(order.name).text(order.phone);
  if (order.address) doc.text(order.address);
  doc.moveDown();

  doc.table({
    columnStyles: ["*", 50, 90, 90].map((width, column) => ({
      width,
      align: { x: column === 0 ? ("left" as const) : ("right" as const) },
    })),
    // Only a thin line under each row.
    defaultStyle: { border: [0, 0, 0.5, 0], borderColor: LINE, padding: 6 },
    data: [
      ["Item", "Quantity", "Price", "Amount"].map(toBold),
      ...order.items.map(({ name, quantity, pricePaise, lineTotalPaise }) => [
        name,
        String(quantity),
        formatPaise(pricePaise),
        formatPaise(lineTotalPaise),
      ]),
    ],
  });
  const totals = getInvoiceTotals(order);
  doc.font(REGULAR).table({
    columnStyles: [
      { width: "*", align: { x: "right" } },
      { width: 110, align: { x: "right" } },
    ],
    defaultStyle: { border: false, padding: [4, 6] },
    // The last line is what the customer pays.
    data: totals.map((line, index) => (index === totals.length - 1 ? line.map(toBold) : line)),
  });

  const payment = order.payablePaise === 0 ? "Paid with gift card" : PAYMENT[order.paymentMethod];
  doc.font(REGULAR).moveDown().text(`Payment: ${payment}`, PAGE_MARGIN);
  doc.end();
  return finished;
}
