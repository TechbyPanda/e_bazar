import request from "supertest";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "#app";
import * as storesRepository from "#modules/stores/stores.repository";
import { createAccount } from "#test/accounts";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { toCsvCell } from "./orders.csv.ts";
import { OrderModel } from "./orders.model.ts";

const ITEM = {
  productId: "6b1a68b015fd732fc1ee1754",
  name: "Shawl, wool",
  pricePaise: 100_00,
  quantity: 2,
  lineTotalPaise: 200_00,
};
const ORDER = {
  userId: "6b1a68b015fd732fc1ee1755",
  items: [ITEM],
  totalPaise: 200_00,
  name: "आशा",
  phone: "9876543210",
  address: "12 MG Road\nBengaluru",
  paymentMethod: "COD" as const,
  status: "placed" as const,
};

let admin: string;

function download(query = "", token = admin) {
  const get = request(app).get(`/api/v1/admin/orders/export${query}`);
  if (token) get.set("Authorization", `Bearer ${token}`);
  return get;
}

// The lines without the column names.
const rowsOf = (text: string) => text.trimEnd().split("\r\n").slice(1);

beforeAll(connectTestDb, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  admin = (await createAccount("Boss", "ADMIN")).token;
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("GET /api/v1/admin/orders/export", () => {
  it("gives a CSV that Excel reads as UTF-8, one line per order", async () => {
    await OrderModel.create({
      ...ORDER,
      subtotalPaise: 200_00,
      totalPaise: 150_00,
      discounts: [{ code: "SAVE50", amountPaise: 50_00 }],
      giftCards: [{ giftCardId: "6b1a68b015fd732fc1ee1756", last4: "6789", amountPaise: 100_00 }],
      createdAt: new Date("2026-12-28T20:00:00Z"),
    });

    const response = await download();

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("text/csv; charset=utf-8");
    expect(response.headers["content-disposition"]).toContain("orders.csv");
    expect(response.text.startsWith("\uFEFFOrder id,")).toBe(true);
    const [row] = rowsOf(response.text);
    expect(row).toContain(
      ',2026-12-29 01:30,placed,Online,आशा,9876543210,12 MG Road Bengaluru,"2 × Shawl, wool",200.00,SAVE50,50.00,150.00,100.00,50.00,COD,unpaid',
    );
  });

  it("follows the filters", async () => {
    const store = await storesRepository.createStore("Mumbai");
    const storeId = String(store?.id);
    await OrderModel.create([
      ORDER,
      { ...ORDER, status: "delivered" as const },
      { ...ORDER, status: "delivered" as const, channel: "STORE" as const, storeId },
    ]);

    expect(rowsOf((await download()).text)).toHaveLength(3);
    expect(rowsOf((await download("?status=delivered")).text)).toHaveLength(2);
    expect(rowsOf((await download("?channel=ONLINE")).text)).toHaveLength(2);
    const ofStore = rowsOf((await download(`?storeId=${storeId}`)).text);
    expect(ofStore).toHaveLength(1);
    expect(ofStore[0]).toContain(",Mumbai,");
  });

  it("is only the column names without orders", async () => {
    expect(rowsOf((await download()).text)).toEqual([]);
  });

  it("refuses a guest, a customer and an unknown filter", async () => {
    const { token } = await createAccount("Asha");

    expect((await download("", "")).status).toBe(401);
    expect((await download("", token)).status).toBe(403);
    expect((await download("?status=lost")).status).toBe(400);
    expect((await download("?page=2")).status).toBe(400);
  });
});

describe("toCsvCell", () => {
  it.each([
    ["=HYPERLINK(1)", "'=HYPERLINK(1)"],
    ["+91 98765", "'+91 98765"],
    ["-1", "'-1"],
    ["@home", "'@home"],
    ['He said "hi", twice', '"He said ""hi"", twice"'],
    ["two\r\nlines", "two lines"],
    ["\n=1+1", "'=1+1"],
    ["Asha", "Asha"],
  ])("writes %j as %j", (value, cell) => {
    expect(toCsvCell(value)).toBe(cell);
  });
});
