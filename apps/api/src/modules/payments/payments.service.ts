import { runInTransaction } from "#config/transaction";
import { NotFoundError, PaymentGatewayError, ValidationError } from "#errors/AppError";
import { ORDER_NOT_FOUND_MESSAGE } from "#modules/orders/orders.constants";
import type { Order } from "#modules/orders/orders.repository";
import * as ordersRepository from "#modules/orders/orders.repository";
import * as ordersService from "#modules/orders/orders.service";
import { queueInvoiceEmail } from "#queue/invoiceQueue";
import * as demo from "./gateways/demo.ts";
import type { PaymentResult } from "./gateways/gateway.ts";
import { findGateway } from "./gateways/index.ts";
import {
  BAD_SIGNATURE_MESSAGE,
  gatewayDownMessage,
  METHOD_UNAVAILABLE_MESSAGE,
  NO_DEMO_PAYMENT_MESSAGE,
  ORDER_EXPIRED_MESSAGE,
} from "./payments.constants.ts";
import type { Payment } from "./payments.repository.ts";
import * as paymentsRepository from "./payments.repository.ts";

const MINUTE_MS = 60_000;
const CHECK_EVERY_MS = 5 * MINUTE_MS;
// After a day, a payment that nobody finished is forgotten.
const CHECK_FOR_MS = 24 * 60 * MINUTE_MS;

async function getOwnOrder(userId: string, orderId: string): Promise<Order> {
  const order = await ordersRepository.findOrderForUser(orderId, userId);
  if (!order) throw new NotFoundError(ORDER_NOT_FOUND_MESSAGE);
  return order;
}

// The one place where a payment changes an order. Safe to run many times, also at the same moment: only the first
// "paid" counts.
async function saveResult(payment: Payment, result: PaymentResult): Promise<void> {
  if (result.status === "open") return;
  if (result.status === "failed") return paymentsRepository.markFailed(payment.id);
  const isRightAmount = result.amountPaise === payment.amountPaise;
  if (!isRightAmount) {
    console.error(
      `Payment ${payment.id}: expected ${payment.amountPaise} paise, the gateway got ${result.amountPaise}`,
    );
  }

  const isOrderPaid = await runInTransaction(async () => {
    if (!(await paymentsRepository.markPaid(payment.id))) return false;
    if (isRightAmount && (await ordersRepository.markOrderPaid(payment.orderId, payment.gateway))) {
      return true;
    }
    // The wrong amount, too late, or already paid another way. The worker sends the money back.
    await paymentsRepository.markRefundDue(payment.id);
    return false;
  });
  if (isOrderPaid) void queueInvoiceEmail(payment.orderId);
}

// Throws when the gateway doesn't answer.
async function checkPayment(payment: Payment): Promise<void> {
  const gateway = findGateway(payment.gateway);
  // Its settings were taken away, so there is nobody to ask.
  if (!gateway) return;
  await paymentsRepository.markChecked(payment.id);
  await saveResult(payment, await gateway.check(payment.gatewayRef));
}

// Without an answer the buyer goes on: money that turns up later is sent back.
async function checkPayments(payments: Payment[]): Promise<void> {
  for (const payment of payments) {
    try {
      await checkPayment(payment);
    } catch (error) {
      console.error(`Could not check payment ${payment.id}`, error);
    }
  }
}

/** Asks the gateways how the order's payments went, and returns the order as it is then. */
export async function confirmPayment(userId: string, orderId: string): Promise<Order> {
  const order = await getOwnOrder(userId, orderId);
  if (order.paymentStatus !== "waiting") return order;
  await checkPayments(await paymentsRepository.listUnfinishedPayments(orderId));
  return getOwnOrder(userId, orderId);
}

/** null: the order needs no payment any more, for example because it was just paid in another tab. */
export async function startPayment(
  userId: string,
  orderId: string,
  method: string,
): Promise<Payment | null> {
  const order = await confirmPayment(userId, orderId);
  if (order.paymentStatus === "expired") throw new ValidationError(ORDER_EXPIRED_MESSAGE);
  if (order.paymentStatus !== "waiting") return null;
  const gateway = findGateway(method);
  if (!gateway) throw new ValidationError(METHOD_UNAVAILABLE_MESSAGE);

  // The same one again, so a second click can't lead to two payments.
  const started = await paymentsRepository.findStartedPayment(orderId);
  if (started?.gateway === gateway.method) return started;

  const amountPaise = order.payablePaise;
  let gatewayRef: string;
  try {
    gatewayRef = await gateway.start({ orderId, amountPaise });
  } catch (error) {
    console.error(error);
    throw new PaymentGatewayError(gatewayDownMessage(gateway.name));
  }
  return paymentsRepository.createPayment({
    orderId,
    gateway: gateway.method,
    gatewayRef,
    amountPaise,
  });
}

/** The payment the buyer can finish now, if there is one. */
export async function getStartedPayment(userId: string, orderId: string): Promise<Payment | null> {
  const order = await getOwnOrder(userId, orderId);
  return order.paymentStatus === "waiting" ? paymentsRepository.findStartedPayment(orderId) : null;
}

/** Cash after all: on delivery, or at the counter for a store order. */
export async function payWithCash(userId: string, orderId: string): Promise<Order> {
  const order = await confirmPayment(userId, orderId);
  if (order.paymentStatus === "expired") throw new ValidationError(ORDER_EXPIRED_MESSAGE);
  if (order.paymentStatus !== "waiting") return order;
  if (await ordersRepository.switchOrderToCash(order)) void queueInvoiceEmail(orderId);
  return getOwnOrder(userId, orderId);
}

/** What the buyer pressed on the demo gateway's page. */
export async function finishDemoPayment(
  userId: string,
  orderId: string,
  succeed: boolean,
): Promise<Order> {
  const payment = await getStartedPayment(userId, orderId);
  if (payment?.gateway !== "DEMO" || !findGateway("DEMO")) {
    throw new NotFoundError(NO_DEMO_PAYMENT_MESSAGE);
  }
  await demo.finishDemoPayment(payment.gatewayRef, succeed);
  return confirmPayment(userId, orderId);
}

// A message from a gateway. It only says which payment to look at: the gateway itself is asked how it went. So even a
// stolen secret can't make an order "paid".
export async function handleWebhook(
  gatewayName: string,
  body: Buffer,
  headers: Headers,
): Promise<void> {
  const gateway = findGateway(gatewayName);
  if (!gateway) throw new NotFoundError(METHOD_UNAVAILABLE_MESSAGE);
  if (!gateway.isWebhookGenuine(body, headers)) throw new ValidationError(BAD_SIGNATURE_MESSAGE);

  const gatewayRef = gateway.readWebhookRef(JSON.parse(body.toString("utf8")));
  const payment =
    gatewayRef && (await paymentsRepository.findPaymentByRef(gateway.method, gatewayRef));
  // Not one of ours: nothing to do, and no error, or the gateway would send it again and again.
  if (payment) await checkPayment(payment);
}

// The functions below are run by the worker, every minute.

/** Finds payments whose buyer closed the page before coming back, also after the order expired. */
export async function checkStartedPayments(now = new Date()): Promise<void> {
  await checkPayments(
    await paymentsRepository.listPaymentsToCheck(
      new Date(now.getTime() - CHECK_FOR_MS),
      new Date(now.getTime() - CHECK_EVERY_MS),
    ),
  );
}

/** Gives stock, coupons and gift card money of unpaid orders back once their time is up. */
export async function expireUnpaidOrders(now = new Date()): Promise<void> {
  for (const orderId of await ordersRepository.listOrderIdsToExpire(now)) {
    try {
      // The last look. When the gateway doesn't answer, the order waits for the next minute.
      for (const payment of await paymentsRepository.listUnfinishedPayments(orderId)) {
        await checkPayment(payment);
      }
      await ordersService.expireOrder(orderId, now);
    } catch (error) {
      console.error(`Could not expire order ${orderId}`, error);
    }
  }
}

export async function sendRefunds(): Promise<void> {
  for (const payment of await paymentsRepository.listRefundsDue()) {
    try {
      const gateway = findGateway(payment.gateway);
      if (!gateway) throw new Error(`${payment.gateway} has no settings`);
      await gateway.refund(payment.gatewayRef);
      await paymentsRepository.markRefunded(payment.id);
      console.info(`Payment ${payment.id} refunded`);
    } catch (error) {
      console.error(`Could not refund payment ${payment.id}`, error);
    }
  }
}
