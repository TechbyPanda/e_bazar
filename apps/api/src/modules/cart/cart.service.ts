import { OutOfStockError, ValidationError } from "#errors/AppError";
import { outOfStockMessage } from "#modules/products/products.constants";
import type { Product } from "#modules/products/products.repository";
import * as productsRepository from "#modules/products/products.repository";
import * as productsService from "#modules/products/products.service";
import { MAX_QUANTITY_MESSAGE, MAX_QUANTITY_PER_ITEM } from "./cart.constants.ts";
import type { CartLine } from "./cart.repository.ts";
import * as cartRepository from "./cart.repository.ts";

export type CartItem = {
  product: Product;
  quantity: number;
  lineTotalPaise: number;
};

export type Cart = {
  items: CartItem[];
  itemCount: number;
  totalPaise: number;
};

// Pure: joins the stored lines with today's products and adds up the totals.
// LATER: tell the shopper when a product in their cart was removed; for now its line is skipped.
export function buildCart(lines: CartLine[], products: Product[]): Cart {
  const productsById = new Map(products.map((product) => [product.id, product]));
  const items: CartItem[] = [];
  for (const line of lines) {
    const product = productsById.get(line.productId);
    if (!product) continue;
    items.push({
      product,
      quantity: line.quantity,
      lineTotalPaise: product.pricePaise * line.quantity,
    });
  }
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    totalPaise: items.reduce((sum, item) => sum + item.lineTotalPaise, 0),
  };
}

function assertQuantityAllowed(product: Product, quantity: number) {
  if (quantity > MAX_QUANTITY_PER_ITEM) throw new ValidationError(MAX_QUANTITY_MESSAGE);
  if (quantity > product.stock)
    throw new OutOfStockError(outOfStockMessage(product.name, product.stock));
}

// Lines whose product has left the shop (hidden) are taken out for good. Otherwise they would stay in the
// cart unseen and make checkout fail.
async function loadCart(userId: string, lines: CartLine[]): Promise<Cart> {
  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  const inShop = new Set(products.map((product) => product.id));
  const goneIds = lines.map((line) => line.productId).filter((id) => !inShop.has(id));
  if (goneIds.length > 0) await cartRepository.removeCartLines(userId, goneIds);
  return buildCart(lines, products);
}

// Sets one product's quantity, adding the line if it isn't in the cart yet.
async function setQuantity(userId: string, product: Product, lines: CartLine[], quantity: number) {
  assertQuantityAllowed(product, quantity);
  const others = lines.filter((line) => line.productId !== product.id);
  const updated = [...others, { productId: product.id, quantity }];
  await cartRepository.saveCartLines(userId, updated);
  return loadCart(userId, updated);
}

export async function getCart(userId: string): Promise<Cart> {
  return loadCart(userId, await cartRepository.findCartLines(userId));
}

// Adds to whatever quantity is already in the cart.
export async function addToCart(
  userId: string,
  productId: string,
  quantity: number,
): Promise<Cart> {
  const product = await productsService.getProduct(productId);
  const lines = await cartRepository.findCartLines(userId);
  const current = lines.find((line) => line.productId === productId)?.quantity ?? 0;
  return setQuantity(userId, product, lines, current + quantity);
}

export async function updateCartItem(
  userId: string,
  productId: string,
  quantity: number,
): Promise<Cart> {
  const product = await productsService.getProduct(productId);
  const lines = await cartRepository.findCartLines(userId);
  return setQuantity(userId, product, lines, quantity);
}

// Removing a product that isn't in the cart leaves the cart as it is.
export async function removeFromCart(userId: string, productId: string): Promise<Cart> {
  const lines = await cartRepository.findCartLines(userId);
  const updated = lines.filter((line) => line.productId !== productId);
  await cartRepository.saveCartLines(userId, updated);
  return loadCart(userId, updated);
}
