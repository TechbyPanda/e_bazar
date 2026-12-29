import request from "supertest";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "#app";
import { CartModel } from "#modules/cart/cart.model";
import { CouponModel } from "#modules/coupons/coupons.model";
import { GiftCardEntryModel, GiftCardModel } from "#modules/giftCards/giftCards.model";
import { OrderModel } from "#modules/orders/orders.model";
import { ProductModel } from "#modules/products/products.model";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { DemoPaymentModel, finishDemoPayment, signDemoWebhook } from "./gateways/demo.ts";
import { PaymentModel } from "./payments.model.ts";
import * as paymentsService from "./payments.service.ts";

const PLACE_ORDER =
  "mutation ($input: PlaceOrderInput!, $method: PaymentMethod) { placeOrder(input: $input, paymentMethod: $method) { id paymentMethod paymentStatus payBy payablePaise } }";
const START =
  "mutation ($orderId: ID!) { startPayment(orderId: $orderId, method: DEMO) { method gatewayRef amountPaise } }";
const FINISH =
  "mutation ($orderId: ID!, $succeed: Boolean!) { finishDemoPayment(orderId: $orderId, succeed: $succeed) { paymentStatus paymentMethod } }";
const CASH =
  "mutation ($orderId: ID!) { payWithCash(orderId: $orderId) { paymentStatus paymentMethod } }";
const DETAILS = { name: "Asha", phone: "9876543210", address: "12 MG Road" };
const PRICE = 100_00;

type Account = { id: string; token: string };
let asha: Account;
let productId: string;

async function order(method: "DEMO" | "COD" = "DEMO", cart: Record<string, unknown> = {}) {
  await CartModel.updateOne(
    { userId: asha.id },
    { items: [{ productId, quantity: 2 }], ...cart },
    { upsert: true },
  );
  const { body } = await postGraphql(PLACE_ORDER, { input: DETAILS, method }, asha.token);
  return body.data.placeOrder as {
    id: string;
    paymentMethod: string;
    paymentStatus: string;
    payBy: string | null;
    payablePaise: number;
  };
}

async function start(orderId: string, token = asha.token) {
  return (await postGraphql(START, { orderId }, token)).body;
}

async function startDemo(orderId: string): Promise<string> {
  return (await start(orderId)).data.startPayment.gatewayRef;
}

async function finish(orderId: string, succeed: boolean) {
  const { body } = await postGraphql(FINISH, { orderId, succeed }, asha.token);
  return body.data.finishDemoPayment;
}

function sendWebhook(body: string, signature: string) {
  return request(app)
    .post("/api/v1/payments/demo/webhook")
    .set("Content-Type", "application/json")
    .set("Demo-Signature", signature)
    .send(body);
}

const statusOf = async (id: string) => (await OrderModel.findById(id).lean())?.paymentStatus;
const stock = async () => (await ProductModel.findById(productId).lean())?.stock;
const paymentStates = async () => (await PaymentModel.find().lean()).map(({ status }) => status);
// Just after the 30 minutes are over.
const later = () => new Date(Date.now() + 31 * 60_000);

beforeAll(async () => {
  await connectTestDb();
  // The unique index, and collections that a transaction then doesn't have to make.
  await Promise.all([PaymentModel.init(), GiftCardEntryModel.init(), OrderModel.init()]);
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  asha = await createAccount("Asha");
  const product = await ProductModel.create({
    name: "Shawl",
    pricePaise: PRICE,
    stock: 5,
    imageUrl: "https://x.test/a.jpg",
  });
  productId = product._id.toString();
});

afterEach(async () => {
  vi.restoreAllMocks();
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("an order that is paid online", () => {
  it("keeps the goods and waits: no sale, no invoice, no next step yet", async () => {
    const placed = await order();
    const admin = await createAccount("Boss", "ADMIN");

    expect(placed).toMatchObject({ paymentMethod: "DEMO", paymentStatus: "waiting" });
    expect(new Date(placed.payBy!).getTime()).toBeGreaterThan(Date.now() + 29 * 60_000);
    expect(await stock()).toBe(3);
    expect((await OrderModel.findById(placed.id).lean())?.invoiceEmail).toBeUndefined();

    const summary = await postGraphql(
      "{ adminSummary { orderCount salesPaise } adminOrders { total } placed: adminOrders(status: placed) { total } salesReport { orderCount } }",
      undefined,
      admin.token,
    );
    expect(summary.body.data).toEqual({
      adminSummary: { orderCount: 0, salesPaise: 0 },
      adminOrders: { total: 1 },
      placed: { total: 0 },
      salesReport: { orderCount: 0 },
    });
    const advanced = await postGraphql(
      `mutation { advanceOrder(id: "${placed.id}", to: shipped) { id } }`,
      undefined,
      admin.token,
    );
    expect(advanced.body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
    const invoice = await request(app)
      .get(`/api/v1/orders/${placed.id}/invoice`)
      .set("Authorization", `Bearer ${asha.token}`);
    expect(invoice.status).toBe(404);
  });

  it("counts once it is paid, and then gets its invoice", async () => {
    const { id } = await order();
    expect((await start(id)).data.startPayment).toMatchObject({
      method: "DEMO",
      amountPaise: 2 * PRICE,
    });

    expect(await finish(id, true)).toEqual({ paymentStatus: "paid", paymentMethod: "DEMO" });

    expect((await OrderModel.findById(id).lean())?.invoiceEmail).toBe("pending");
    expect(await paymentStates()).toEqual(["paid"]);
    expect((await start(id)).data.startPayment).toBeNull();
    const analyst = await createAccount("Neha", "ANALYTICS");
    const report = await postGraphql(
      "{ salesReport { byPaymentMethod { paymentMethod totalPaise orderCount } } }",
      undefined,
      analyst.token,
    );
    expect(report.body.data.salesReport.byPaymentMethod).toEqual([
      { paymentMethod: "DEMO", totalPaise: 2 * PRICE, orderCount: 1 },
    ]);
  });

  it("can be tried again after a failure, or paid in cash after all", async () => {
    const { id } = await order();
    const first = await startDemo(id);
    expect(await finish(id, false)).toMatchObject({ paymentStatus: "waiting" });

    const second = await startDemo(id);
    expect(second).not.toBe(first);
    // Asking again gives the same one.
    expect(await startDemo(id)).toBe(second);

    const cash = await postGraphql(CASH, { orderId: id }, asha.token);
    expect(cash.body.data.payWithCash).toEqual({ paymentStatus: "unpaid", paymentMethod: "COD" });
    expect((await OrderModel.findById(id).lean())?.invoiceEmail).toBe("pending");
    expect(await stock()).toBe(3);
  });

  it("skips the payment when a gift card covers everything", async () => {
    const card = await GiftCardModel.create({
      codeHash: "x",
      last4: "0001",
      amountPaise: 500_00,
      balancePaise: 500_00,
    });

    expect(await order("DEMO", { giftCardIds: [card._id] })).toMatchObject({
      payablePaise: 0,
      paymentMethod: "COD",
      paymentStatus: "paid",
    });
  });

  it("can't be paid, confirmed or finished by someone else", async () => {
    const { id } = await order();
    await startDemo(id);
    const ravi = await createAccount("Ravi");

    expect((await start(id, ravi.token)).errors[0].extensions.code).toBe("NOT_FOUND");
    for (const query of [
      CASH,
      FINISH.replace("$succeed)", "true)").replace(", $succeed: Boolean!", ""),
    ]) {
      const { body } = await postGraphql(query, { orderId: id }, ravi.token);
      expect(body.errors[0].extensions.code).toBe("NOT_FOUND");
    }
    expect(await statusOf(id)).toBe("waiting");
  });
});

describe("messages from a gateway", () => {
  it("refuses a made-up one", async () => {
    const { id } = await order();
    const body = JSON.stringify({ payment: await startDemo(id), status: "paid" });

    expect((await sendWebhook(body, "")).status).toBe(400);
    expect((await sendWebhook(body, "0".repeat(64))).status).toBe(400);
    expect((await sendWebhook(`${body} `, signDemoWebhook(body))).status).toBe(400);
    expect(await statusOf(id)).toBe("waiting");
  });

  it("asks the gateway instead of believing even a genuine one", async () => {
    const { id } = await order();
    const body = JSON.stringify({ payment: await startDemo(id), status: "paid" });

    expect((await sendWebhook(body, signDemoWebhook(body))).status).toBe(204);
    expect(await statusOf(id)).toBe("waiting");
  });

  it("counts the same payment once, however often and however fast it is reported", async () => {
    const { id } = await order();
    const ref = await startDemo(id);
    await finishDemoPayment(ref, true);
    const body = JSON.stringify({ payment: ref });

    const answers = await Promise.all(
      [1, 2, 3].map(() => sendWebhook(body, signDemoWebhook(body))),
    );

    expect(answers.map(({ status }) => status)).toEqual([204, 204, 204]);
    expect(await statusOf(id)).toBe("paid");
    expect(await paymentStates()).toEqual(["paid"]);
  });

  it("ignores a payment we don't know, and knows no other gateway", async () => {
    const body = JSON.stringify({ payment: "6b1a68b015fd732fc1ee1754" });

    expect((await sendWebhook(body, signDemoWebhook(body))).status).toBe(204);
    expect((await request(app).post("/api/v1/payments/nobody/webhook").send("{}")).status).toBe(
      404,
    );
  });

  it("sends a different amount back and keeps waiting", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { id } = await order();
    const ref = await startDemo(id);
    await DemoPaymentModel.updateOne({ _id: ref }, { amountPaise: 1_00 });

    expect(await finish(id, true)).toMatchObject({ paymentStatus: "waiting" });
    expect(await paymentStates()).toEqual(["refund_due"]);
  });
});

describe("an order that nobody pays", () => {
  it("gives stock, coupon and gift card money back, once", async () => {
    await CouponModel.create({ code: "TEN", kind: "MAIN", percent: 10, minOrderPaise: 0 });
    const card = await GiftCardModel.create({
      codeHash: "x",
      last4: "0001",
      amountPaise: 50_00,
      balancePaise: 50_00,
    });
    const { id } = await order("DEMO", { couponCodes: ["TEN"], giftCardIds: [card._id] });
    const used = async () => (await CouponModel.findOne().lean())?.usedCount;
    const balance = async () => (await GiftCardModel.findOne().lean())?.balancePaise;
    expect([await stock(), await used(), await balance()]).toEqual([3, 1, 0]);

    await paymentsService.expireUnpaidOrders();
    expect(await statusOf(id)).toBe("waiting");
    await paymentsService.expireUnpaidOrders(later());
    await paymentsService.expireUnpaidOrders(later());

    expect(await statusOf(id)).toBe("expired");
    expect([await stock(), await used(), await balance()]).toEqual([5, 0, 50_00]);
    const entries = await GiftCardEntryModel.find().sort({ _id: 1 }).lean();
    expect(entries.map(({ changePaise }) => changePaise)).toEqual([-50_00, 50_00]);
    expect((await start(id)).errors[0].extensions.code).toBe("VALIDATION_ERROR");
  });

  it("isn't cancelled when it was paid, but the buyer never came back", async () => {
    const { id } = await order();
    await finishDemoPayment(await startDemo(id), true);

    await paymentsService.expireUnpaidOrders(later());

    expect(await statusOf(id)).toBe("paid");
    expect(await stock()).toBe(3);
  });

  it("sends money back that arrives too late", async () => {
    const { id } = await order();
    const ref = await startDemo(id);
    await paymentsService.expireUnpaidOrders(later());
    await finishDemoPayment(ref, true);

    await paymentsService.checkStartedPayments(new Date(Date.now() + 6 * 60_000));
    expect(await paymentStates()).toEqual(["refund_due"]);
    await paymentsService.sendRefunds();

    expect(await paymentStates()).toEqual(["refunded"]);
    expect((await DemoPaymentModel.findById(ref).lean())?.status).toBe("refunded");
    expect(await statusOf(id)).toBe("expired");
    expect(await stock()).toBe(5);
  });

  it("also sends it back when that payment had failed at first", async () => {
    const { id } = await order();
    const ref = await startDemo(id);
    await finish(id, false);
    await paymentsService.expireUnpaidOrders(later());
    await DemoPaymentModel.updateOne({ _id: ref }, { status: "paid" });

    await paymentsService.checkStartedPayments(new Date(Date.now() + 6 * 60_000));

    expect(await paymentStates()).toEqual(["refund_due"]);
  });

  it("leaves cash orders alone", async () => {
    const { id, paymentStatus } = await order("COD");

    await paymentsService.expireUnpaidOrders(later());

    expect(paymentStatus).toBe("unpaid");
    expect(await stock()).toBe(3);
    expect(await statusOf(id)).toBeUndefined();
  });
});
