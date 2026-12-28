import { runInTransaction } from "#config/transaction";
import type { Page } from "#constants/pagination";
import { EmptyCartError, NotFoundError, OutOfStockError, ValidationError } from "#errors/AppError";
import type { CartLine } from "#modules/cart/cart.repository";
import * as cartRepository from "#modules/cart/cart.repository";
import { outOfStockMessage } from "#modules/products/products.constants";
import type { Product } from "#modules/products/products.repository";
import * as productsRepository from "#modules/products/products.repository";
import {
  EMPTY_CART_MESSAGE,
  ORDER_NOT_FOUND_MESSAGE,
  ORDER_STATUSES,
  PRODUCT_GONE_MESSAGE,
  wrongStepMessage,
  type OrderStatus,
} from "./orders.constants.ts";
import type { Order, OrderItem } from "./orders.repository.ts";
import * as ordersRepository from "./orders.repository.ts";
import type { DeliveryDetails } from "./orders.validator.ts";

// Pure: one order line per cart line, with today's name and price copied in. Throws if a product is gone
// or has too little stock, before anything is written.
export function buildOrderItems(lines: CartLine[], products: Product[]): OrderItem[] {
  const productsById = new Map(products.map((product) => [product.id, product]));
  return lines.map((line) => {
    const product = productsById.get(line.productId);
    if (!product) throw new NotFoundError(PRODUCT_GONE_MESSAGE);
    if (line.quantity > product.stock) {
      throw new OutOfStockError(outOfStockMessage(product.name, product.stock));
    }
    return {
      productId: product.id,
      name: product.name,
      pricePaise: product.pricePaise,
      quantity: line.quantity,
      lineTotalPaise: product.pricePaise * line.quantity,
    };
  });
}

async function reduceStock(items: OrderItem[]) {
  for (const item of items) {
    const reduced = await productsRepository.decrementStock(item.productId, item.quantity);
    if (!reduced) throw new OutOfStockError(outOfStockMessage(item.name, 0));
  }
}

// Products hidden since the shopper opened the page: refuse once, and take them out of the cart, so the next try
// matches what the shopper then sees. Outside the transaction, because refusing would undo the taking out.
async function refuseGoneProducts(userId: string) {
  const lines = await cartRepository.findCartLines(userId);
  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  const inShop = new Set(products.map((product) => product.id));
  const goneIds = lines.map((line) => line.productId).filter((id) => !inShop.has(id));
  if (goneIds.length === 0) return;
  await cartRepository.removeCartLines(userId, goneIds);
  throw new NotFoundError(PRODUCT_GONE_MESSAGE);
}

export async function placeOrder(userId: string, details: DeliveryDetails): Promise<Order> {
  await refuseGoneProducts(userId);

  // Stock, order and cart change together or not at all. The cart is read inside too, so pressing the button twice
  // can't order the same cart twice.
  return runInTransaction(async () => {
    const lines = await cartRepository.findCartLines(userId);
    if (lines.length === 0) throw new EmptyCartError(EMPTY_CART_MESSAGE);

    const products = await productsRepository.findProductsByIds(
      lines.map((line) => line.productId),
    );
    const items = buildOrderItems(lines, products);
    await reduceStock(items);
    const order = await ordersRepository.createOrder({
      userId,
      items,
      totalPaise: items.reduce((sum, item) => sum + item.lineTotalPaise, 0),
      ...details,
      paymentMethod: "COD",
      status: "placed",
    });
    await cartRepository.clearCart(userId);
    return order;
  });
}

// null when the order doesn't exist or belongs to someone else.
export async function getOrder(userId: string, orderId: string): Promise<Order | null> {
  return ordersRepository.findOrderForUser(orderId, userId);
}

export async function listOrdersOfUser(
  userId: string,
  { page, limit }: { page: number; limit: number },
): Promise<Page<Order>> {
  const [items, total] = await Promise.all([
    ordersRepository.listOrdersOfUser(userId, { skip: (page - 1) * limit, limit }),
    ordersRepository.countOrdersOfUser(userId),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

// The functions below are for the admin only; the resolvers check that.

export async function listOrders({
  page,
  limit,
  status,
}: {
  page: number;
  limit: number;
  status?: OrderStatus | undefined;
}): Promise<Page<Order>> {
  const [items, total] = await Promise.all([
    ordersRepository.listOrders({ skip: (page - 1) * limit, limit, status }),
    ordersRepository.countOrders({ status }),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

// Moves an order one step along ORDER_STATUSES.
export async function advanceOrder(id: string, to: OrderStatus): Promise<Order> {
  const from = ORDER_STATUSES[ORDER_STATUSES.indexOf(to) - 1];
  const moved = from ? await ordersRepository.changeOrderStatus(id, from, to) : null;
  if (moved) return moved;

  const status = await ordersRepository.findOrderStatus(id);
  if (!status) throw new NotFoundError(ORDER_NOT_FOUND_MESSAGE);
  throw new ValidationError(wrongStepMessage(status));
}
