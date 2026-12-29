import { expect, it } from "vitest";
import { buildDemoOrders, DEMO_ORDER_DAYS } from "./demoOrders.ts";
import { SAMPLE_PRODUCTS } from "./sampleProducts.ts";

const NOW = new Date("2026-12-28T12:00:00Z");
// The real ones: the number of products changes which orders are made.
const PRODUCTS = SAMPLE_PRODUCTS.map((product, index) => ({ id: `p${index}`, ...product }));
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

it("has several orders to look at in every status", () => {
  for (const status of ["placed", "shipped", "delivered"]) {
    expect(orders.filter((order) => order.status === status).length, status).toBeGreaterThan(3);
  }
  // Goods sold in a store are already with the customer.
  const storeOrders = orders.filter((order) => order.channel === "STORE");
  expect(new Set(storeOrders.map((order) => order.status))).toEqual(new Set(["delivered"]));
});

it("adds up", () => {
  for (const { items, subtotalPaise, discounts, totalPaise } of orders) {
    const itemsPaise = items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0);
    const discountPaise = discounts.reduce((sum, { amountPaise }) => sum + amountPaise, 0);
    expect(subtotalPaise).toBe(itemsPaise);
    expect(totalPaise).toBe(itemsPaise - discountPaise);
  }
  expect(orders.some(({ discounts }) => discounts.length > 0)).toBe(true);
});
