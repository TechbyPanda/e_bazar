import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { SendMail } from "#config/mailer";
import { CartModel } from "#modules/cart/cart.model";
import { OrderModel } from "#modules/orders/orders.model";
import * as ordersService from "#modules/orders/orders.service";
import { ProductModel } from "#modules/products/products.model";
import { createAccount } from "#test/accounts";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { listPendingInvoiceOrderIds, sendInvoiceEmail } from "./invoices.service.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

let orderId: string;

beforeAll(connectTestDb, TEST_DB_HOOK_TIMEOUT_MS);

// Placed the real way. Nothing connects to Redis in the tests, so this is also "ordering while Redis is down".
beforeEach(async () => {
  const { id: userId } = await createAccount("Asha");
  const product = await ProductModel.create({
    name: "Shawl",
    pricePaise: 100_00,
    stock: 5,
    imageUrl: "https://x.test/a.jpg",
  });
  await CartModel.create({ userId, items: [{ productId: product._id, quantity: 2 }] });
  const order = await ordersService.placeOrder(userId, {
    name: "Asha Verma",
    phone: "9876543210",
    address: "12 MG Road",
  });
  orderId = order.id;
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("sendInvoiceEmail", () => {
  it("sends the buyer the PDF, and only once", async () => {
    const sendMail = vi.fn<SendMail>().mockResolvedValue();

    await sendInvoiceEmail(orderId, sendMail);
    await sendInvoiceEmail(orderId, sendMail);

    expect(sendMail).toHaveBeenCalledTimes(1);
    const mail = sendMail.mock.calls[0]?.[0];
    expect(mail?.to).toBe("asha@example.com");
    expect(mail?.text).toContain("2 × Shawl");
    expect(mail?.text).toContain("Total: ₹200.00");
    expect(mail?.attachments[0]?.filename).toBe(`invoice-${orderId}.pdf`);
    expect(mail?.attachments[0]?.content.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("can be tried again after the mail server failed", async () => {
    const sendMail = vi
      .fn<SendMail>()
      .mockRejectedValueOnce(new Error("mail server is down"))
      .mockResolvedValue();

    await expect(sendInvoiceEmail(orderId, sendMail)).rejects.toThrow("mail server is down");
    expect(await listPendingInvoiceOrderIds()).toEqual([orderId]);

    await sendInvoiceEmail(orderId, sendMail);
    expect(sendMail).toHaveBeenCalledTimes(2);
    expect(await listPendingInvoiceOrderIds()).toEqual([]);
  });
});

describe("listPendingInvoiceOrderIds", () => {
  it("finds an order that was placed while Redis was down", async () => {
    expect(await listPendingInvoiceOrderIds()).toEqual([orderId]);
  });

  it("gives up after two days, and leaves out orders that want no email", async () => {
    // The driver's own update: Mongoose doesn't let createdAt change.
    await OrderModel.collection.updateOne(
      {},
      { $set: { createdAt: new Date(Date.now() - 3 * DAY_MS) } },
    );
    await OrderModel.create({
      userId: "6b1a68b015fd732fc1ee1754",
      items: [],
      totalPaise: 0,
      name: "Walk-in",
      phone: "9876543210",
      channel: "STORE",
      paymentMethod: "COUNTER",
      status: "delivered",
    });

    expect(await listPendingInvoiceOrderIds()).toEqual([]);
  });
});
