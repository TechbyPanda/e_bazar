import { Types } from "mongoose";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { OrderModel } from "#modules/orders/orders.model";
import { StoreModel } from "#modules/stores/stores.model";
import { getSalesReport } from "./analytics.service.ts";

const REPORT =
  "query ($days: Int) { salesReport(days: $days) { totalPaise orderCount averagePaise byDay { day } bestSellers { name } } }";
const NOW = new Date("2026-12-28T12:00:00Z");
const TOTE = new Types.ObjectId().toString();
const DIYA = new Types.ObjectId().toString();

let mumbaiId: string;

type SeedOrder = { at: string; storeId?: string; items?: [string, string, number, number][] };

async function createOrder({ at, storeId, items = [[TOTE, "Tote", 100, 1]] }: SeedOrder) {
  const lines = items.map(([productId, name, pricePaise, quantity]) => ({
    productId,
    name,
    pricePaise,
    quantity,
    lineTotalPaise: pricePaise * quantity,
  }));
  await OrderModel.create({
    userId: new Types.ObjectId(),
    items: lines,
    totalPaise: lines.reduce((sum, line) => sum + line.lineTotalPaise, 0),
    name: "Asha",
    phone: "9876543210",
    paymentMethod: storeId ? "COUNTER" : "COD",
    status: "delivered",
    ...(storeId && { channel: "STORE", storeId }),
    createdAt: new Date(at),
  });
}

beforeAll(async () => {
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  mumbaiId = (await StoreModel.create({ name: "Mumbai" }))._id.toString();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("getSalesReport", () => {
  it("adds up to the same total by day and by place", async () => {
    await createOrder({ at: "2026-12-28T06:00:00Z", items: [[TOTE, "Tote", 100, 3]] });
    await createOrder({ at: "2026-12-27T06:00:00Z", storeId: mumbaiId });
    await createOrder({ at: "2026-12-27T07:00:00Z", storeId: mumbaiId });

    const report = await getSalesReport(7, NOW);

    expect(report).toMatchObject({ totalPaise: 500, orderCount: 3, averagePaise: 167 });
    expect(report.byDay).toHaveLength(7);
    expect(report.byDay.slice(-3)).toEqual([
      { day: "2026-12-26", totalPaise: 0, orderCount: 0 },
      { day: "2026-12-27", totalPaise: 200, orderCount: 2 },
      { day: "2026-12-28", totalPaise: 300, orderCount: 1 },
    ]);
    expect(report.bySource).toMatchObject([
      { storeId: null, name: "Online", totalPaise: 300, orderCount: 1 },
      { storeId: mumbaiId, name: "Mumbai", totalPaise: 200, orderCount: 2 },
    ]);
  });

  it("follows the Indian day, at both ends of the period", async () => {
    // 21 December 23:59 in India: one minute too early.
    await createOrder({ at: "2026-12-21T18:29:00Z" });
    // 22 December 00:00 in India.
    await createOrder({ at: "2026-12-21T18:30:00Z" });

    const report = await getSalesReport(7, NOW);

    expect(report.orderCount).toBe(1);
    expect(report.byDay[0]).toEqual({ day: "2026-12-22", totalPaise: 100, orderCount: 1 });
  });

  it("ranks products by units sold, whatever they cost", async () => {
    await createOrder({
      at: "2026-12-28T06:00:00Z",
      items: [
        [DIYA, "Diya", 9_000, 1],
        [TOTE, "Tote", 100, 2],
      ],
    });
    await createOrder({ at: "2026-12-27T06:00:00Z" });

    const { bestSellers } = await getSalesReport(7, NOW);

    expect(bestSellers).toEqual([
      { productId: TOTE, name: "Tote", quantity: 3, totalPaise: 300 },
      { productId: DIYA, name: "Diya", quantity: 1, totalPaise: 9_000 },
    ]);
  });

  it("leaves out a store that is turned off, unless it sold something in the period", async () => {
    await StoreModel.updateOne({ _id: mumbaiId }, { $set: { isActive: false } });
    const names = async () => (await getSalesReport(7, NOW)).bySource.map(({ name }) => name);

    expect(await names()).toEqual(["Online"]);
    await createOrder({ at: "2026-12-28T06:00:00Z", storeId: mumbaiId });
    expect(await names()).toEqual(["Mumbai", "Online"]);
  });
});

describe("salesReport", () => {
  it("is for admin and analytics accounts only", async () => {
    for (const role of ["ADMIN", "ANALYTICS"] as const) {
      const { token } = await createAccount(role, role);
      const { salesReport } = (await postGraphql(REPORT, {}, token)).body.data;
      expect(salesReport).toMatchObject({ totalPaise: 0, averagePaise: 0, bestSellers: [] });
      expect(salesReport.byDay).toHaveLength(30);
    }
    for (const role of ["CUSTOMER", "STORE_STAFF"] as const) {
      const { token } = await createAccount(role, role);
      const response = await postGraphql(REPORT, {}, token);
      expect(response.body.errors[0].extensions.code, role).toBe("FORBIDDEN");
    }
    expect((await postGraphql(REPORT)).body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
  });

  it("refuses any other period", async () => {
    const { token } = await createAccount("Meera", "ANALYTICS");

    const response = await postGraphql(REPORT, { days: 3650 }, token);

    expect(response.body.errors[0].message).toBe("days must be 7, 30 or 90");
  });
});
