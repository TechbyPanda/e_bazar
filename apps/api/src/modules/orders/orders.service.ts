import { runInTransaction } from "#config/transaction";
import type { Page } from "#constants/pagination";
import {
  EmptyCartError,
  NotFoundError,
  OutOfStockError,
  PriceChangedError,
  ValidationError,
  WalkInRequiredError,
} from "#errors/AppError";
import { EMPTY_CART_MESSAGE } from "#modules/cart/cart.constants";
import type { CartLine, CartOwner } from "#modules/cart/cart.repository";
import * as cartRepository from "#modules/cart/cart.repository";
import { priceCart } from "#modules/cart/cart.service";
import * as couponsService from "#modules/coupons/coupons.service";
import * as giftCardsService from "#modules/giftCards/giftCards.service";
import { outOfStockMessage } from "#modules/products/products.constants";
import type { Product } from "#modules/products/products.repository";
import { findGateway } from "#modules/payments/gateways/index";
import { METHOD_UNAVAILABLE_MESSAGE, PAY_WITHIN_MS } from "#modules/payments/payments.constants";
import * as productsRepository from "#modules/products/products.repository";
import * as storesRepository from "#modules/stores/stores.repository";
import { WALK_IN_REQUIRED_MESSAGE } from "#modules/walkIns/walkIns.constants";
import type { WalkIn } from "#modules/walkIns/walkIns.repository";
import * as walkInsRepository from "#modules/walkIns/walkIns.repository";
import type { StoreStaff } from "#modules/walkIns/walkIns.service";
import { queueInvoiceEmail } from "#queue/invoiceQueue";
import {
  ORDER_NOT_FOUND_MESSAGE,
  ORDER_STATUSES,
  priceChangedMessage,
  PRODUCT_GONE_MESSAGE,
  wrongStepMessage,
  type OrderStatus,
  type PaymentMethod,
} from "./orders.constants.ts";
import { CSV_HEADER, toOrderCsvRow } from "./orders.csv.ts";
import type { NewOrder, Order, OrderFilter, OrderItem } from "./orders.repository.ts";
import * as ordersRepository from "./orders.repository.ts";
import type { DeliveryDetails } from "./orders.validator.ts";

export type PaymentChoice = {
  /** Without it: cash. */
  chosen?: PaymentMethod | undefined;
  /** What the buyer was told they still have to pay. If it is different by now, they decide again. */
  expectedPaise?: number | undefined;
};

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
async function refuseGoneProducts(owner: CartOwner) {
  const lines = await cartRepository.findCartLines(owner);
  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  const inShop = new Set(products.map((product) => product.id));
  const goneIds = lines.map((line) => line.productId).filter((id) => !inShop.has(id));
  if (goneIds.length === 0) return;
  await cartRepository.removeCartLines(owner, goneIds);
  throw new NotFoundError(PRODUCT_GONE_MESSAGE);
}

// How the order will be paid. At a gateway it first waits for the money; the goods are kept for the buyer meanwhile.
function getPaymentFields(
  cash: "COD" | "COUNTER",
  chosen: PaymentMethod,
  payablePaise: number,
): Pick<NewOrder, "paymentMethod" | "paymentStatus" | "payBy" | "invoiceEmail"> {
  // Gift cards paid all of it: there is nothing to ask a gateway for.
  if (chosen !== cash && payablePaise > 0) {
    if (!findGateway(chosen)) throw new ValidationError(METHOD_UNAVAILABLE_MESSAGE);
    return {
      paymentMethod: chosen,
      paymentStatus: "waiting",
      payBy: new Date(Date.now() + PAY_WITHIN_MS),
    };
  }
  // The email is for online orders: a walk-in gives no address.
  return { paymentMethod: cash, ...(cash === "COD" && { invoiceEmail: "pending" }) };
}

// Turns a cart into an order. Only call it inside runInTransaction: stock, order and cart change together or not at
// all. The cart is read here too, so pressing the button twice can't order the same cart twice.
async function orderCart(
  owner: CartOwner,
  details: Pick<
    NewOrder,
    "userId" | "name" | "phone" | "address" | "channel" | "storeId" | "walkInId" | "status"
  >,
  { cash, chosen, expectedPaise }: { cash: "COD" | "COUNTER" } & PaymentChoice,
): Promise<Order> {
  const cart = await cartRepository.findCart(owner);
  const { lines } = cart;
  if (lines.length === 0) throw new EmptyCartError(EMPTY_CART_MESSAGE);

  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  const items = buildOrderItems(lines, products);
  const subtotalPaise = items.reduce((sum, item) => sum + item.lineTotalPaise, 0);
  const { discounts, totalPaise, giftCards, payablePaise } = await priceCart(
    owner,
    cart,
    subtotalPaise,
  );
  if (expectedPaise !== undefined && expectedPaise !== payablePaise) {
    throw new PriceChangedError(priceChangedMessage(payablePaise));
  }

  await reduceStock(items);
  await couponsService.claimCoupons(discounts);
  const order = await ordersRepository.createOrder({
    ...details,
    ...getPaymentFields(cash, chosen ?? cash, payablePaise),
    items,
    subtotalPaise,
    discounts: discounts.filter(({ amountPaise }) => amountPaise > 0),
    totalPaise,
    giftCards: giftCards.filter(({ amountPaise }) => amountPaise > 0),
  });
  await giftCardsService.spendGiftCards(giftCards, order.id);
  await cartRepository.clearCart(owner);
  return order;
}

export async function placeOrder(
  userId: string,
  details: DeliveryDetails,
  payment: PaymentChoice = {},
): Promise<Order> {
  const owner: CartOwner = { type: "user", id: userId };
  await refuseGoneProducts(owner);
  const order = await runInTransaction(() =>
    orderCart(
      owner,
      {
        ...details,
        userId,
        channel: "ONLINE",
        storeId: null,
        status: "placed",
      },
      { cash: "COD", ...payment },
    ),
  );
  // Only now that the order is saved, and without waiting for it.
  // One that waits for payment gets it later.
  if (order.paymentStatus !== "waiting") void queueInvoiceEmail(order.id);
  return order;
}

// The customer pays in the store and takes the goods, so the order is already delivered. Ends the walk-in.
export async function placeStoreOrder(
  staff: StoreStaff,
  walkIn: WalkIn,
  payment: PaymentChoice = {},
): Promise<Order> {
  const owner: CartOwner = { type: "walkIn", id: walkIn.id };
  await refuseGoneProducts(owner);
  return runInTransaction(async () => {
    const order = await orderCart(
      owner,
      {
        userId: staff.id,
        name: walkIn.name,
        phone: walkIn.phone,
        address: null,
        channel: "STORE",
        storeId: staff.storeId,
        walkInId: walkIn.id,
        status: "delivered",
      },
      { cash: "COUNTER", ...payment },
    );
    const ended = await walkInsRepository.markWalkInOrdered(walkIn.id, staff.storeId, order.id);
    if (!ended) throw new WalkInRequiredError(WALK_IN_REQUIRED_MESSAGE);
    return order;
  });
}

// Its time to pay is over: everything the order had taken goes back, all or nothing. Does nothing when it was paid at
// the last moment.
export async function expireOrder(id: string, now: Date): Promise<void> {
  await runInTransaction(async () => {
    const order = await ordersRepository.markOrderExpired(id, now);
    if (!order) return;
    for (const { productId, quantity } of order.items) {
      await productsRepository.changeStock(productId, quantity);
    }
    await couponsService.giveCouponsBack(order.discounts);
    await giftCardsService.giveMoneyBack(order.giftCards, order.id);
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
  ...filter
}: OrderFilter & { page: number; limit: number }): Promise<Page<Order>> {
  const [items, total] = await Promise.all([
    ordersRepository.listOrders({ skip: (page - 1) * limit, limit, ...filter }),
    ordersRepository.countOrders(filter),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

// The lines of a CSV file. The stores are read before the first line, so a database that is down is still a normal error.
export async function exportOrders(filter: OrderFilter): Promise<AsyncGenerator<string>> {
  const stores = await storesRepository.listStores();
  const storeNames = new Map(stores.map((store) => [store.id, store.name]));

  async function* writeLines() {
    yield CSV_HEADER;
    for await (const order of ordersRepository.streamOrders(filter)) {
      const storeName = order.storeId ? (storeNames.get(order.storeId) ?? "Store") : null;
      yield toOrderCsvRow(order, storeName);
    }
  }
  return writeLines();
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
