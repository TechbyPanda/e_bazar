// Replaces every product with the samples below and resets the demo accounts (a customer with an empty cart, an admin, a store and an analytics user). Local development only: `npm run seed -w api`.
import mongoose from "mongoose";
import { env } from "#config/env";
import { DB_SERVER_SELECTION_TIMEOUT_MS } from "#constants/server";
import { hashPassword } from "#modules/auth/password";
import { CartModel } from "#modules/cart/cart.model";
import { ProductModel } from "#modules/products/products.model";
import { StoreModel } from "#modules/stores/stores.model";
import { UserModel } from "#modules/users/users.model";

function imageFor(slug: string) {
  return `https://picsum.photos/seed/${slug}/600/600`;
}

// Local accounts with a public password: this script refuses to run in production.
const DEMO_PASSWORD = "chowkly-demo";

const DEMO_CUSTOMER = {
  // Always the same id, so its orders are still there after a re-seed.
  _id: "000000000000000000000001",
  name: "Asha Verma",
  email: "asha@example.com",
  phone: "9876543210",
  address: "12 MG Road, Indiranagar, Bengaluru 560038",
};

const DEMO_ADMIN = { name: "Demo Admin", email: "admin@example.com", role: "ADMIN" as const };

// Always the same id, so its orders are still there after a re-seed.
const DEMO_STORE = { _id: "000000000000000000000002", name: "Mumbai" };
const DEMO_STORE_LOGIN = {
  name: DEMO_STORE.name,
  email: "mumbai@example.com",
  role: "STORE_STAFF" as const,
  storeId: DEMO_STORE._id,
};
const DEMO_ANALYST = {
  name: "Demo Analyst",
  email: "analytics@example.com",
  role: "ANALYTICS" as const,
};

const DEMO_ACCOUNTS = [DEMO_CUSTOMER, DEMO_ADMIN, DEMO_STORE_LOGIN, DEMO_ANALYST];

const SAMPLE_PRODUCTS = [
  {
    name: "Handwoven cotton tote",
    description: "Sturdy everyday bag, handwoven on a pit loom in Kerala.",
    pricePaise: 49_900,
    imageUrl: imageFor("cotton-tote"),
    stock: 25,
  },
  {
    name: "Brass diya set (4 pieces)",
    description: "Polished brass oil lamps for festivals and daily puja.",
    pricePaise: 89_900,
    imageUrl: imageFor("brass-diya"),
    stock: 40,
  },
  {
    name: "Block-printed bedsheet",
    description: "Double bedsheet with two pillow covers, hand block-printed in Jaipur.",
    pricePaise: 1_49_900,
    imageUrl: imageFor("block-print-bedsheet"),
    stock: 12,
  },
  {
    name: "Darjeeling first flush tea, 100 g",
    description: "Light, floral loose-leaf tea from a single estate.",
    pricePaise: 64_900,
    imageUrl: imageFor("darjeeling-tea"),
    stock: 60,
  },
  {
    name: "Terracotta planter",
    description: "Hand-thrown 8-inch pot with a drainage hole and saucer.",
    pricePaise: 39_900,
    imageUrl: imageFor("terracotta-planter"),
    stock: 30,
  },
  {
    name: "Kolhapuri leather sandals",
    description: "Vegetable-tanned leather, hand-stitched in Kolhapur.",
    pricePaise: 1_29_900,
    imageUrl: imageFor("kolhapuri-sandals"),
    stock: 18,
  },
  {
    name: "Madhubani painting, A4",
    description: "Original hand-painted artwork on handmade paper, unframed.",
    pricePaise: 2_49_900,
    imageUrl: imageFor("madhubani-painting"),
    stock: 5,
  },
  {
    name: "Cold-pressed coconut oil, 500 ml",
    description: "Wood-pressed from sun-dried copra, no additives.",
    pricePaise: 34_900,
    imageUrl: imageFor("coconut-oil"),
    stock: 80,
  },
  {
    name: "Bamboo cutlery set",
    description: "Reusable spoon, fork, knife and straw in a cotton pouch.",
    pricePaise: 29_900,
    imageUrl: imageFor("bamboo-cutlery"),
    stock: 100,
  },
  {
    name: "Silk stole, Banarasi weave",
    description: "Lightweight silk stole with a zari border.",
    pricePaise: 1_99_900,
    imageUrl: imageFor("banarasi-stole"),
    stock: 15,
  },
  {
    name: "Wooden spice box",
    description: "Sheesham wood masala dabba with seven steel bowls.",
    pricePaise: 99_900,
    imageUrl: imageFor("spice-box"),
    stock: 20,
  },
  {
    name: "Jute doormat",
    description: "Natural jute mat, 40 × 60 cm, anti-slip backing.",
    pricePaise: 44_900,
    imageUrl: imageFor("jute-doormat"),
    stock: 0,
  },
  {
    name: "Khadi kurta, indigo",
    description: "Hand-spun cotton kurta dyed with natural indigo.",
    pricePaise: 1_79_900,
    imageUrl: imageFor("khadi-kurta"),
    stock: 22,
  },
  {
    name: "Copper water bottle, 1 litre",
    description: "Leak-proof pure copper bottle with a hammered finish.",
    pricePaise: 79_900,
    imageUrl: imageFor("copper-bottle"),
    stock: 35,
  },
  {
    name: "Channapatna wooden toy train",
    description: "Lacquered wooden train in natural colours, safe for toddlers.",
    pricePaise: 59_900,
    imageUrl: imageFor("wooden-train"),
    stock: 28,
  },
  {
    name: "Pashmina shawl",
    description: "Soft hand-woven pashmina from Kashmir, 70 × 200 cm.",
    pricePaise: 4_99_900,
    imageUrl: imageFor("pashmina-shawl"),
    stock: 6,
  },
  {
    name: "Alphonso mango pickle, 400 g",
    description: "Spicy raw-mango pickle in cold-pressed mustard oil.",
    pricePaise: 24_900,
    imageUrl: imageFor("mango-pickle"),
    stock: 90,
  },
  {
    name: "Blue pottery coasters (set of 6)",
    description: "Hand-painted Jaipur blue pottery with cork backing.",
    pricePaise: 69_900,
    imageUrl: imageFor("blue-pottery"),
    stock: 16,
  },
  {
    name: "Kalamkari cushion cover",
    description: "Hand-painted cotton cover, 16 × 16 inches.",
    pricePaise: 39_900,
    imageUrl: imageFor("kalamkari-cushion"),
    stock: 0,
  },
  {
    name: "Organic turmeric powder, 200 g",
    description: "High-curcumin Lakadong turmeric from Meghalaya.",
    pricePaise: 19_900,
    imageUrl: imageFor("turmeric"),
    stock: 120,
  },
  {
    name: "Dhokra brass elephant",
    description: "Lost-wax cast brass figurine, 4 inches tall.",
    pricePaise: 1_09_900,
    imageUrl: imageFor("dhokra-elephant"),
    stock: 9,
  },
  {
    name: "Handmade neem soap (pack of 3)",
    description: "Cold-process soap with neem and tulsi, no palm oil.",
    pricePaise: 29_900,
    imageUrl: imageFor("neem-soap"),
    stock: 75,
  },
  {
    name: "Phulkari dupatta",
    description: "Bright silk-thread embroidery on cotton, from Punjab.",
    pricePaise: 1_59_900,
    imageUrl: imageFor("phulkari-dupatta"),
    stock: 11,
  },
  {
    name: "Cane laundry basket",
    description: "Hand-woven cane basket with a lid, 40 litres.",
    pricePaise: 1_19_900,
    imageUrl: imageFor("cane-basket"),
    stock: 14,
  },
  {
    name: "Sandalwood incense sticks, 100 g",
    description: "Hand-rolled agarbatti with natural sandalwood.",
    pricePaise: 14_900,
    imageUrl: imageFor("sandalwood-incense"),
    stock: 150,
  },
  {
    name: "Marble chakla belan",
    description: "White marble rolling board and wooden pin.",
    pricePaise: 89_900,
    imageUrl: imageFor("marble-chakla"),
    stock: 0,
  },
  {
    name: "Ikat cotton table runner",
    description: "Double-ikat handloom runner from Pochampally, 150 cm.",
    pricePaise: 74_900,
    imageUrl: imageFor("ikat-runner"),
    stock: 19,
  },
  {
    name: "Kashmiri saffron, 1 g",
    description: "Grade-A mongra saffron threads in a glass vial.",
    pricePaise: 54_900,
    imageUrl: imageFor("saffron"),
    stock: 40,
  },
  {
    name: "Jaipuri quilt (razai), single",
    description: "Lightweight hand-block-printed cotton quilt.",
    pricePaise: 2_29_900,
    imageUrl: imageFor("jaipuri-razai"),
    stock: 8,
  },
  {
    name: "Steel tiffin box, 3 tiers",
    description: "Food-grade stainless steel lunch box with a clip lock.",
    pricePaise: 64_900,
    imageUrl: imageFor("steel-tiffin"),
    stock: 45,
  },
];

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
    await ProductModel.deleteMany({});
    await ProductModel.insertMany(SAMPLE_PRODUCTS);
    await ProductModel.createIndexes();
    const passwordHash = await hashPassword(DEMO_PASSWORD);
    await StoreModel.updateOne(
      { _id: DEMO_STORE._id },
      { $set: { name: DEMO_STORE.name, isActive: true } },
      { upsert: true },
    );
    await UserModel.deleteMany({ email: { $in: DEMO_ACCOUNTS.map(({ email }) => email) } });
    await UserModel.create(DEMO_ACCOUNTS.map((account) => ({ ...account, passwordHash })));
    await CartModel.deleteMany({ userId: DEMO_CUSTOMER._id });
    console.info(
      `Seeded ${SAMPLE_PRODUCTS.length} products. Sign in with password ${DEMO_PASSWORD}:`,
    );
    for (const { name, email } of DEMO_ACCOUNTS) console.info(`  ${name}: ${email}`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seed();
