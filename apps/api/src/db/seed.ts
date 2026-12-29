// Fills the local database with a demo shop: `npm run seed`. Resets the sample products (sampleProducts.ts), the
// demo accounts (demoAccounts.ts) and the demo orders (demoOrders.ts). Everything else stays: your own products,
// accounts and orders. Local development only.
import mongoose from "mongoose";
import { env } from "#config/env";
import { DB_SERVER_SELECTION_TIMEOUT_MS } from "#constants/server";
import { CouponModel } from "#modules/coupons/coupons.model";
import { hashPassword } from "#modules/auth/password";
import { CartModel } from "#modules/cart/cart.model";
import { hashGiftCardCode, normalizeGiftCardCode } from "#modules/giftCards/giftCardCode";
import { GiftCardEntryModel, GiftCardModel } from "#modules/giftCards/giftCards.model";
import { OrderModel } from "#modules/orders/orders.model";
import { ProductModel } from "#modules/products/products.model";
import { StoreModel } from "#modules/stores/stores.model";
import { UserModel } from "#modules/users/users.model";
import { WalkInModel } from "#modules/walkIns/walkIns.model";
import {
  DEMO_ACCOUNTS,
  DEMO_CUSTOMERS,
  DEMO_OFFICE,
  DEMO_STORE_LOGINS,
  DEMO_STORES,
  DEMO_WALK_INS,
} from "./demoAccounts.ts";
import { buildDemoCoupons, DEMO_GIFT_CARDS, DEMO_ORDER_COUPON } from "./demoDiscounts.ts";
import { buildDemoOrders } from "./demoOrders.ts";
import { SAMPLE_PRODUCTS } from "./sampleProducts.ts";

// A public password: this script refuses to run in production.
const DEMO_PASSWORD = "chowkly-demo";

async function seedAccounts() {
  for (const { _id, ...store } of DEMO_STORES) {
    await StoreModel.updateOne({ _id }, { $set: store }, { upsert: true });
  }
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  await UserModel.deleteMany({ email: { $in: DEMO_ACCOUNTS.map(({ email }) => email) } });
  await UserModel.insertMany(DEMO_ACCOUNTS.map((account) => ({ ...account, passwordHash })));
  await CartModel.deleteMany({ userId: { $in: DEMO_CUSTOMERS.map(({ _id }) => _id) } });
}

// Updated by name, not deleted and made again: a product keeps its id, so carts and past orders still find it.
async function seedProducts() {
  await ProductModel.createIndexes();
  const products = [];
  for (const { name, ...details } of SAMPLE_PRODUCTS) {
    const product = await ProductModel.findOneAndUpdate(
      { name },
      { $set: { ...details, isHidden: false } },
      { upsert: true, returnDocument: "after", runValidators: true },
    ).lean();
    products.push({ id: product._id.toString(), name, pricePaise: product.pricePaise });
  }
  return products;
}

async function seedOrders(products: Awaited<ReturnType<typeof seedProducts>>) {
  const orders = buildDemoOrders(products, new Date());
  await OrderModel.deleteMany({ _id: { $in: orders.map(({ _id }) => _id) } });
  await OrderModel.insertMany(orders);

  await WalkInModel.deleteMany({ _id: { $in: DEMO_WALK_INS.map(({ _id }) => _id) } });
  await WalkInModel.insertMany(
    DEMO_WALK_INS.map((walkIn, index) => ({
      ...walkIn,
      items: [{ productId: products[index]!.id, quantity: index + 1 }],
    })),
  );
  return orders;
}

// Replaced by code, so coupons you made yourself stay.
async function seedCoupons(orders: Awaited<ReturnType<typeof seedOrders>>) {
  const usedCount = orders.filter(({ discounts }) => discounts.length > 0).length;
  const coupons = buildDemoCoupons(new Date()).map((coupon) =>
    coupon.code === DEMO_ORDER_COUPON.code ? { ...coupon, usedCount } : coupon,
  );
  await CouponModel.deleteMany({ code: { $in: coupons.map(({ code }) => code) } });
  await CouponModel.insertMany(coupons);
}

// The demo cards are full again. Cards you made yourself stay.
async function seedGiftCards() {
  const ids = DEMO_GIFT_CARDS.map(({ _id }) => _id);
  await GiftCardEntryModel.deleteMany({ giftCardId: { $in: ids } });
  await GiftCardModel.deleteMany({ _id: { $in: ids } });
  await GiftCardModel.insertMany(
    DEMO_GIFT_CARDS.map(({ _id, code, amountPaise, customerEmail }) => ({
      _id,
      codeHash: hashGiftCardCode(normalizeGiftCardCode(code)),
      last4: code.slice(-4),
      amountPaise,
      balancePaise: amountPaise,
      userId: DEMO_CUSTOMERS.find(({ email }) => email === customerEmail)?._id,
    })),
  );
}

async function seed() {
  if (env.NODE_ENV === "production") {
    console.error("Refusing to seed: NODE_ENV is production");
    process.exitCode = 1;
    return;
  }

  // Direct connect, not connectDb(): a script should fail fast instead of retrying forever.
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: DB_SERVER_SELECTION_TIMEOUT_MS,
    });
  } catch {
    console.error("Cannot connect to MongoDB. Is MongoDB running? npm run db:up");
    process.exitCode = 1;
    return;
  }

  try {
    await seedAccounts();
    const products = await seedProducts();
    const orders = await seedOrders(products);
    await seedCoupons(orders);
    await seedGiftCards();
    console.info(`Seeded ${products.length} products and ${orders.length} orders.`);
    console.info("Coupons to try: WELCOME10 or FESTIVE20, together with EXTRA5 and SAVE50.");
    console.info(
      `Gift cards: ${DEMO_GIFT_CARDS.map(({ code }) => code).join(" (anyone), ")} (asha only)`,
    );
    console.info(`Sign in with password ${DEMO_PASSWORD}:`);
    const emails = (accounts: { email: string }[]) => accounts.map(({ email }) => email).join(", ");
    console.info(`  Admin and analytics: ${emails(DEMO_OFFICE)}`);
    console.info(`  Store staff: ${emails(DEMO_STORE_LOGINS)} (pune is turned off)`);
    console.info(`  Customers: ${emails(DEMO_CUSTOMERS)}`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seed();
