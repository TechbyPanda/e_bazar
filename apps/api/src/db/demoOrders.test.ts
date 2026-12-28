import { expect, it } from "vitest";
import { buildDemoOrders, DEMO_ORDER_DAYS } from "./demoOrders.ts";

const NOW = new Date("2026-12-28T12:00:00Z");
const PRODUCTS = [
  { id: "p1", name: "Tote", pricePaise: 49_900 },
  { id: "p2", name: "Diya", pricePaise: 9_900 },
];
const orders = buildDemoOrders(PRODUCTS, NOW);

it("makes the same orders on every run, each with its own id", () => {
  expect(buildDemoOrders(PRODUCTS, NOW)).toEqual(orders);
  expect(new Set(orders.map((order) => order._id)).size).toBe(orders.length);
});

it("covers the whole period, never the future", () => {
  const times = orders.map((order) => order.createdAt.getTime());
  const firstDay = NOW.getTime() - DEMO_ORDER_DAYS * 24 * 60 * 60 * 1000;

  expect(Math.max(...times)).toBeLessThanOrEqual(NOW.getTime());
  expect(Math.min(...times)).toBeGreaterThanOrEqual(firstDay);
});

it("shows every status, online and in stores", () => {
  const kinds = new Set(orders.map((order) => `${order.channel} ${order.status}`));

  expect([...kinds].sort()).toEqual([
    "ONLINE delivered",
    "ONLINE placed",
    "ONLINE shipped",
    "STORE delivered",
  ]);
});

it("adds up", () => {
  for (const { items, totalPaise } of orders) {
    expect(items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0)).toBe(totalPaise);
  }
});
