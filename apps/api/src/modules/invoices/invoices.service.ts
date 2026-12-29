import type { SendMail } from "#config/mailer";
import { NotFoundError } from "#errors/AppError";
import { ORDER_NOT_FOUND_MESSAGE } from "#modules/orders/orders.constants";
import type { Order } from "#modules/orders/orders.repository";
import * as ordersRepository from "#modules/orders/orders.repository";
import * as storesRepository from "#modules/stores/stores.repository";
import type { User } from "#modules/users/users.repository";
import * as usersRepository from "#modules/users/users.repository";
import { createInvoiceEmail } from "./invoices.email.ts";
import { createInvoicePdf } from "./invoices.pdf.ts";

// An invoice that couldn't be sent for this long is given up: the buyer can still download it.
const GIVE_UP_AFTER_MS = 2 * 24 * 60 * 60 * 1000;

const NO_INVOICE_YET_MESSAGE = "There is an invoice once the order is paid";

export async function buildInvoice(order: Order): Promise<Buffer> {
  const store = order.storeId ? await storesRepository.findStoreById(order.storeId) : null;
  return createInvoicePdf(order, store?.name ?? null);
}

// Your own orders; the admin gets everyone's. "Not found" for someone else's, so it doesn't reveal that it exists.
export async function getInvoice(user: User, orderId: string): Promise<Buffer> {
  const order =
    user.role === "ADMIN"
      ? await ordersRepository.findOrder(orderId)
      : await ordersRepository.findOrderForUser(orderId, user.id);
  if (!order) throw new NotFoundError(ORDER_NOT_FOUND_MESSAGE);
  if (order.paymentStatus === "waiting" || order.paymentStatus === "expired") {
    throw new NotFoundError(NO_INVOICE_YET_MESSAGE);
  }
  return buildInvoice(order);
}

// Run by the worker, maybe more than once for the same order: an order that is already "sent" is skipped. An error
// leaves it "pending", so it is tried again.
export async function sendInvoiceEmail(orderId: string, sendMail: SendMail): Promise<void> {
  const pending = await ordersRepository.findOrderWithPendingInvoice(orderId);
  if (!pending) return;
  const { order, userId } = pending;
  const email = (await usersRepository.findEmailsByIds([userId])).get(userId);
  if (!email) throw new Error("The buyer has no account any more");

  await sendMail(createInvoiceEmail(order, email, await buildInvoice(order)));
  await ordersRepository.markInvoiceSent(orderId);
}

export function listPendingInvoiceOrderIds(): Promise<string[]> {
  return ordersRepository.listOrderIdsWithPendingInvoice(new Date(Date.now() - GIVE_UP_AFTER_MS));
}
