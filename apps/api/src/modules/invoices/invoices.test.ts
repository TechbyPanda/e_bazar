import request from "supertest";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "#app";
import { OrderModel } from "#modules/orders/orders.model";
import type { Order } from "#modules/orders/orders.repository";
import { createAccount } from "#test/accounts";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { getInvoiceTotals } from "./invoices.pdf.ts";

const ITEM = {
  productId: "6b1a68b015fd732fc1ee1754",
  name: "Shawl",
  pricePaise: 100_00,
  quantity: 2,
  lineTotalPaise: 200_00,
};

let asha: { id: string; token: string };
let orderId: string;

function download(id: string, token?: string) {
  const get = request(app).get(`/api/v1/orders/${id}/invoice`);
  if (token) get.set("Authorization", `Bearer ${token}`);
  return get;
}

beforeAll(connectTestDb, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  asha = await createAccount("Asha");
  const order = await OrderModel.create({
    userId: asha.id,
    items: [ITEM],
    totalPaise: 200_00,
    name: "Asha",
    phone: "9876543210",
    address: "12 MG Road",
    paymentMethod: "COD",
    status: "placed",
  });
  orderId = order._id.toString();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("GET /api/v1/orders/:id/invoice", () => {
  it("gives the buyer a PDF to save", async () => {
    const response = await download(orderId, asha.token);

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("application/pdf");
    expect(response.headers["content-disposition"]).toBe(
      `attachment; filename=invoice-${orderId}.pdf`,
    );
    expect(response.headers["cache-control"]).toBe("private, no-store");
    expect((response.body as Buffer).subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("gives the admin every invoice", async () => {
    const { token } = await createAccount("Boss", "ADMIN");

    expect((await download(orderId, token)).status).toBe(200);
  });

  it("answers the same for someone else's order as for one that doesn't exist", async () => {
    const { token } = await createAccount("Ravi");

    for (const id of [orderId, "6b1a68b015fd732fc1ee1799", "nonsense"]) {
      const response = await download(id, token);
      expect(response.status).toBe(404);
      expect(response.body.error.message).toBe("Order not found");
    }
  });

  it.each([undefined, "not-a-token"])("refuses a guest (%s)", async (token) => {
    expect((await download(orderId, token)).status).toBe(401);
  });
});

describe("getInvoiceTotals", () => {
  const PLAIN: Pick<
    Order,
    "subtotalPaise" | "discounts" | "totalPaise" | "giftCards" | "payablePaise"
  > = {
    subtotalPaise: 200_00,
    discounts: [],
    totalPaise: 200_00,
    giftCards: [],
    payablePaise: 200_00,
  };

  it("is one line without discounts and gift cards", () => {
    expect(getInvoiceTotals(PLAIN)).toEqual([["Total", "₹200.00"]]);
  });

  it("lists every discount and gift card", () => {
    expect(
      getInvoiceTotals({
        ...PLAIN,
        discounts: [{ code: "SAVE50", amountPaise: 50_00 }],
        totalPaise: 150_00,
        giftCards: [{ id: "1", last4: "6789", amountPaise: 100_00 }],
        payablePaise: 50_00,
      }),
    ).toEqual([
      ["Subtotal", "₹200.00"],
      ["Coupon SAVE50", "−₹50.00"],
      ["Total", "₹150.00"],
      ["Gift card ending in 6789", "−₹100.00"],
      ["To pay", "₹50.00"],
    ]);
  });
});
