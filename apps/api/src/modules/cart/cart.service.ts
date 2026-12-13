import { OutOfStockError, ValidationError } from "../../errors/AppError.ts";
import { outOfStockMessage } from "../products/products.constants.ts";
import type { Product } from "../products/products.repository.ts";
import * as productsRepository from "../products/products.repository.ts";
import * as productsService from "../products/products.service.ts";
import * as usersService from "../users/users.service.ts";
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

async function loadCart(lines: CartLine[]): Promise<Cart> {
  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  return buildCart(lines, products);
}

// Sets one product's quantity, adding the line if it isn't in the cart yet.
async function setQuantity(userId: string, product: Product, lines: CartLine[], quantity: number) {
  assertQuantityAllowed(product, quantity);
  const others = lines.filter((line) => line.productId !== product.id);
  const updated = [...others, { productId: product.id, quantity }];
  await cartRepository.saveCartLines(userId, updated);
  return loadCart(updated);
}

export async function getCart(userId: string): Promise<Cart> {
  await usersService.requireUser(userId);
  return loadCart(await cartRepository.findCartLines(userId));
}

// Adds to whatever quantity is already in the cart.
export async function addToCart(
  userId: string,
  productId: string,
  quantity: number,
): Promise<Cart> {
  await usersService.requireUser(userId);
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
  await usersService.requireUser(userId);
  const product = await productsService.getProduct(productId);
  const lines = await cartRepository.findCartLines(userId);
  return setQuantity(userId, product, lines, quantity);
}

// Removing a product that isn't in the cart leaves the cart as it is.
export async function removeFromCart(userId: string, productId: string): Promise<Cart> {
  await usersService.requireUser(userId);
  const lines = await cartRepository.findCartLines(userId);
  const updated = lines.filter((line) => line.productId !== productId);
  await cartRepository.saveCartLines(userId, updated);
  return loadCart(updated);
}
