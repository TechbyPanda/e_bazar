import type { OrderStatus } from "#modules/orders/orders.constants";
import { DEMO_CUSTOMERS, DEMO_STORE_LOGINS } from "./demoAccounts.ts";
import { DEMO_ORDER_COUPON } from "./demoDiscounts.ts";

export const DEMO_ORDER_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
// Online orders younger than this are still on their way.
const SHIPPED_AFTER_DAYS = 4;
const DELIVERED_AFTER_DAYS = 9;
const ONLINE_SHARE = 0.6;
// Every sixth order used a coupon.
const COUPON_EVERY = 6;
const WALK_IN_NAMES = [
  "Rahul Deshpande",
  "Sneha Kulkarni",
  "Imran Shaikh",
  "Lakshmi Narayanan",
  "George Mathew",
  "Pooja Agarwal",
  "Harpreet Kaur",
  "Anita Bose",
  "Suresh Pillai",
  "Zoya Ansari",
  "Manish Tiwari",
  "Divya Shetty",
];

type DemoProduct = { id: string; name: string; pricePaise: number };

// Random-looking numbers from 0 to 1, but the same ones on every run (the "mulberry32" recipe).
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function getOnlineStatus(ageDays: number): OrderStatus {
  if (ageDays < SHIPPED_AFTER_DAYS) return "placed";
  return ageDays < DELIVERED_AFTER_DAYS ? "shipped" : "delivered";
}

function priceOrder(subtotalPaise: number, hasCoupon: boolean) {
  const { code, percent } = DEMO_ORDER_COUPON;
  const amountPaise = hasCoupon ? Math.floor((subtotalPaise * percent) / 100) : 0;
  return {
    subtotalPaise,
    discounts: hasCoupon ? [{ code, amountPaise }] : [],
    totalPaise: subtotalPaise - amountPaise,
  };
}

const HOUR_MS = 60 * 60 * 1000;
const INDIA_AHEAD_MS = 5.5 * HOUR_MS;
const STORE_OPENS_AT = 10;
const STORE_OPEN_HOURS = 11;

// Squeezes the day into opening hours, in Indian time: nobody buys in a store at 3 am.
function toOpeningHours(date: Date, now: Date): Date {
  const inIndia = date.getTime() + INDIA_AHEAD_MS;
  const dayStart = Math.floor(inIndia / DAY_MS) * DAY_MS;
  const partOfDay = (inIndia - dayStart) / DAY_MS;
  const sinceMidnight = (STORE_OPENS_AT + partOfDay * STORE_OPEN_HOURS) * HOUR_MS;
  const moved = new Date(dayStart + sinceMidnight - INDIA_AHEAD_MS);
  return moved <= now ? moved : new Date(moved.getTime() - DAY_MS);
}

/** Three months of orders up to `now`, a few a day and slowly growing. The same on every run, apart from the dates. */
export function buildDemoOrders(products: DemoProduct[], now: Date) {
  const random = createRandom(4);
  const pick = <TItem>(items: TItem[]) => items[Math.floor(random() * items.length)]!;
  // The last customer has no orders, to show what that looks like.
  const buyers = DEMO_CUSTOMERS.slice(0, -1);

  function buildItems() {
    // A Set: the same product twice in one order would be two lines.
    const chosen = new Set(
      Array.from({ length: 1 + Math.floor(random() * 3) }, () => pick(products)),
    );
    return [...chosen].map(({ id, name, pricePaise }) => {
      const quantity = random() < 0.75 ? 1 : 2;
      return { productId: id, name, pricePaise, quantity, lineTotalPaise: pricePaise * quantity };
    });
  }

  function buildOrder(ageDays: number) {
    const items = buildItems();
    const common = {
      items,
      totalPaise: items.reduce((sum, item) => sum + item.lineTotalPaise, 0),
      createdAt: new Date(now.getTime() - ageDays * DAY_MS),
    };
    if (random() < ONLINE_SHARE) {
      const { _id, name, phone, address } = pick(buyers);
      return {
        ...common,
        userId: _id,
        name,
        phone,
        address,
        channel: "ONLINE" as const,
        paymentMethod: "COD" as const,
        status: getOnlineStatus(ageDays),
      };
    }
    // A store that is turned off sold its last items a while ago.
    const login = pick(DEMO_STORE_LOGINS.filter((store) => !store.isDisabled || ageDays > 45));
    return {
      ...common,
      createdAt: toOpeningHours(common.createdAt, now),
      userId: login._id,
      name: pick(WALK_IN_NAMES),
      phone: `98765${String(Math.floor(random() * 100_000)).padStart(5, "0")}`,
      channel: "STORE" as const,
      storeId: login.storeId,
      paymentMethod: "COUNTER" as const,
      status: "delivered" as const,
    };
  }

  const orders = [];
  for (let day = DEMO_ORDER_DAYS - 1; day >= 0; day--) {
    const growth = 1 + (DEMO_ORDER_DAYS - day) / DEMO_ORDER_DAYS;
    const count = Math.floor(growth + random() * 3);
    for (let i = 0; i < count; i++) orders.push(buildOrder(day + random()));
  }
  // Their own range of ids, so a re-seed replaces exactly these and no order that was really placed.
  return orders.map((order, index) => ({
    _id: (0xd0000 + index).toString(16).padStart(24, "0"),
    ...order,
    ...priceOrder(order.totalPaise, index % COUPON_EVERY === 0),
  }));
}
