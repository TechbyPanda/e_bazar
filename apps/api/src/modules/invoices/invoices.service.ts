import { NotFoundError } from "#errors/AppError";
import { ORDER_NOT_FOUND_MESSAGE } from "#modules/orders/orders.constants";
import type { Order } from "#modules/orders/orders.repository";
import * as ordersRepository from "#modules/orders/orders.repository";
import * as storesRepository from "#modules/stores/stores.repository";
import type { User } from "#modules/users/users.repository";
import { createInvoicePdf } from "./invoices.pdf.ts";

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
  return buildInvoice(order);
}
