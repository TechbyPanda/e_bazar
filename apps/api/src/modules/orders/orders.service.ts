import { EmptyCartError, NotFoundError, OutOfStockError } from "../../errors/AppError.ts";
import type { CartLine } from "../cart/cart.repository.ts";
import * as cartRepository from "../cart/cart.repository.ts";
import { outOfStockMessage } from "../products/products.constants.ts";
import type { Product } from "../products/products.repository.ts";
import * as productsRepository from "../products/products.repository.ts";
import { EMPTY_CART_MESSAGE, PRODUCT_GONE_MESSAGE } from "./orders.constants.ts";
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

// LATER: run the stock updates, the order insert and the cart clear in one MongoDB transaction. Today a
// buyer who loses a race for the last unit midway leaves the earlier items' stock reduced.
async function reduceStock(items: OrderItem[]) {
  for (const item of items) {
    const reduced = await productsRepository.decrementStock(item.productId, item.quantity);
    if (!reduced) throw new OutOfStockError(outOfStockMessage(item.name, 0));
  }
}

export async function placeOrder(userId: string, details: DeliveryDetails): Promise<Order> {
  const lines = await cartRepository.findCartLines(userId);
  if (lines.length === 0) throw new EmptyCartError(EMPTY_CART_MESSAGE);

  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  // Hidden since the shopper opened the page: the next try, without it, matches what they then see.
  const goneIds = lines
    .map((line) => line.productId)
    .filter((id) => !products.some((product) => product.id === id));
  if (goneIds.length > 0) await cartRepository.removeCartLines(userId, goneIds);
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
}

// null when the order doesn't exist or belongs to someone else.
export async function getOrder(userId: string, orderId: string): Promise<Order | null> {
  return ordersRepository.findOrderForUser(orderId, userId);
}
