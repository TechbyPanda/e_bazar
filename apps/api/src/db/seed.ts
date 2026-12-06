// Replaces every product with the samples below. Local development only: `npm run seed -w api`.
import mongoose from "mongoose";
import { env } from "../config/env.ts";
import { DB_SERVER_SELECTION_TIMEOUT_MS } from "../constants/server.ts";
import { ProductModel } from "../modules/products/products.model.ts";

function imageFor(slug: string) {
  return `https://picsum.photos/seed/${slug}/600/600`;
}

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
    console.error("Cannot connect to MongoDB. Is MongoDB running? docker compose up -d");
    process.exitCode = 1;
    return;
  }

  try {
    await ProductModel.deleteMany({});
    await ProductModel.insertMany(SAMPLE_PRODUCTS);
    await ProductModel.createIndexes();
    console.info(`Seeded ${SAMPLE_PRODUCTS.length} products`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seed();
