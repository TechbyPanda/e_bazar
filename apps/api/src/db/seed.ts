// Fills the local database with a demo shop: `npm run seed`. Replaces every product, the demo accounts (demoAccounts.ts)
// and the demo orders (demoOrders.ts). Other accounts, and orders that were really placed, stay. Local development only.
import mongoose from "mongoose";
import { env } from "#config/env";
import { DB_SERVER_SELECTION_TIMEOUT_MS } from "#constants/server";
import { hashPassword } from "#modules/auth/password";
import { CartModel } from "#modules/cart/cart.model";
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

async function seedProducts() {
  await ProductModel.deleteMany({});
  const products = await ProductModel.insertMany(SAMPLE_PRODUCTS);
  await ProductModel.createIndexes();
  return products.map(({ id, name, pricePaise }) => ({ id: String(id), name, pricePaise }));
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
  return orders.length;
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
    const orderCount = await seedOrders(products);
    console.info(`Seeded ${products.length} products and ${orderCount} orders.`);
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
