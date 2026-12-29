import type { Mail } from "#config/mailer";
import { formatPaise } from "#constants/money";
import { SHOP_NAME } from "#constants/shop";
import type { Order } from "#modules/orders/orders.repository";

export function createInvoiceEmail(order: Order, to: string, pdf: Buffer): Mail {
  return {
    messageId: `<invoice-${order.id}@chowkly.example>`,
    to,
    subject: `Your ${SHOP_NAME} order for ${formatPaise(order.totalPaise)}`,
    text: [
      `Hello ${order.name},`,
      "",
      `Thank you for your order. Your invoice is attached.`,
      "",
      ...order.items.map((item) => `${item.quantity} × ${item.name}`),
      "",
      `Total: ${formatPaise(order.totalPaise)}`,
      `Order id: ${order.id}`,
      "",
      `You can follow it on ${SHOP_NAME} under My orders.`,
    ].join("\n"),
    attachments: [{ filename: `invoice-${order.id}.pdf`, content: pdf }],
  };
}
