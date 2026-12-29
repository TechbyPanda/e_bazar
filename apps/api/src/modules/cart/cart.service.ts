import { EmptyCartError, OutOfStockError, ValidationError } from "#errors/AppError";
import type { CartDiscount } from "#modules/coupons/coupons.service";
import * as couponsService from "#modules/coupons/coupons.service";
import type { CartGiftCard } from "#modules/giftCards/giftCards.service";
import * as giftCardsService from "#modules/giftCards/giftCards.service";
import { outOfStockMessage } from "#modules/products/products.constants";
import type { Product } from "#modules/products/products.repository";
import * as productsRepository from "#modules/products/products.repository";
import * as productsService from "#modules/products/products.service";
import {
  EMPTY_CART_MESSAGE,
  MAX_QUANTITY_MESSAGE,
  MAX_QUANTITY_PER_ITEM,
} from "./cart.constants.ts";
import type { CartLine, CartOwner, StoredCart } from "./cart.repository.ts";
import * as cartRepository from "./cart.repository.ts";

export type CartItem = {
  product: Product;
  quantity: number;
  lineTotalPaise: number;
};

/** What a cart costs, after its coupons and gift cards. */
export type CartPrice = {
  discounts: CartDiscount[];
  discountPaise: number;
  /** After discounts. */
  totalPaise: number;
  giftCards: CartGiftCard[];
  giftCardPaise: number;
  /** What is left to pay: the total without what gift cards pay. */
  payablePaise: number;
};

export type Cart = CartPrice & {
  items: CartItem[];
  itemCount: number;
  /** Before discounts. */
  subtotalPaise: number;
};

// A walk-in has no account, so cards made for one customer don't work there.
function getBuyerId(owner: CartOwner): string | null {
  return owner.type === "user" ? owner.id : null;
}

// Pure: joins the stored lines with today's products and adds them up.
// LATER: tell the shopper when a product in their cart was removed; for now its line is skipped.
function buildCartItems(lines: CartLine[], products: Product[]) {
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
    subtotalPaise: items.reduce((sum, item) => sum + item.lineTotalPaise, 0),
  };
}

function assertQuantityAllowed(product: Product, quantity: number) {
  if (quantity > MAX_QUANTITY_PER_ITEM) throw new ValidationError(MAX_QUANTITY_MESSAGE);
  if (quantity > product.stock)
    throw new OutOfStockError(outOfStockMessage(product.name, product.stock));
}

// Coupons first, then gift cards: a gift card is money, so it pays what is left after the discounts. The order uses
// this too, so the cart and the order can't add up differently.
export async function priceCart(
  owner: CartOwner,
  { couponCodes, giftCardIds }: StoredCart,
  subtotalPaise: number,
): Promise<CartPrice> {
  const { discounts, discountPaise } = await couponsService.priceCoupons(
    couponCodes,
    subtotalPaise,
  );
  const totalPaise = subtotalPaise - discountPaise;
  const { giftCards, giftCardPaise } = await giftCardsService.priceGiftCards(
    giftCardIds,
    getBuyerId(owner),
    totalPaise,
  );
  return {
    discounts,
    discountPaise,
    totalPaise,
    giftCards,
    giftCardPaise,
    payablePaise: totalPaise - giftCardPaise,
  };
}

/**
 * Takes lines out for good when their product has left the shop (hidden). Otherwise they would stay in the cart unseen
 * and make checkout fail. `products`: those of the lines that are still in the shop. Returns whether any line went.
 */
export async function removeGoneProducts(
  owner: CartOwner,
  lines: CartLine[],
  products: Product[],
): Promise<boolean> {
  const idsInShop = new Set(products.map((product) => product.id));
  const goneIds = lines.map((line) => line.productId).filter((id) => !idsInShop.has(id));
  if (goneIds.length === 0) return false;
  await cartRepository.removeCartLines(owner, goneIds);
  return true;
}

async function loadCart(owner: CartOwner, stored: StoredCart): Promise<Cart> {
  const { lines } = stored;
  const products = await productsRepository.findProductsByIds(lines.map((line) => line.productId));
  await removeGoneProducts(owner, lines, products);
  const cart = buildCartItems(lines, products);
  return { ...cart, ...(await priceCart(owner, stored, cart.subtotalPaise)) };
}

// Sets one product's quantity, adding the line if it isn't in the cart yet.
async function setQuantity(owner: CartOwner, product: Product, cart: StoredCart, quantity: number) {
  assertQuantityAllowed(product, quantity);
  const others = cart.lines.filter((line) => line.productId !== product.id);
  const lines = [...others, { productId: product.id, quantity }];
  await cartRepository.saveCartLines(owner, lines);
  return loadCart(owner, { ...cart, lines });
}

export async function getCart(owner: CartOwner): Promise<Cart> {
  return loadCart(owner, await cartRepository.findCart(owner));
}

// Adds to whatever quantity is already in the cart.
export async function addToCart(
  owner: CartOwner,
  productId: string,
  quantity: number,
): Promise<Cart> {
  const product = await productsService.getProduct(productId);
  const cart = await cartRepository.findCart(owner);
  const current = cart.lines.find((line) => line.productId === productId)?.quantity ?? 0;
  return setQuantity(owner, product, cart, current + quantity);
}

export async function updateCartItem(
  owner: CartOwner,
  productId: string,
  quantity: number,
): Promise<Cart> {
  const product = await productsService.getProduct(productId);
  return setQuantity(owner, product, await cartRepository.findCart(owner), quantity);
}

// Removing a product that isn't in the cart leaves the cart as it is.
export async function removeFromCart(owner: CartOwner, productId: string): Promise<Cart> {
  const cart = await cartRepository.findCart(owner);
  const lines = cart.lines.filter((line) => line.productId !== productId);
  await cartRepository.saveCartLines(owner, lines);
  return loadCart(owner, { ...cart, lines });
}

export async function applyCoupon(
  owner: CartOwner,
  input: { code: string; replaceMain: boolean },
): Promise<Cart> {
  const { items, subtotalPaise } = await getCart(owner);
  if (items.length === 0) throw new EmptyCartError(EMPTY_CART_MESSAGE);
  // Read after getCart, which may have changed the stored cart.
  const { couponCodes } = await cartRepository.findCart(owner);
  const updated = await couponsService.addCouponCode(couponCodes, input, subtotalPaise);
  await cartRepository.saveCouponCodes(owner, updated);
  return getCart(owner);
}

// Removing a coupon that isn't on the cart leaves the cart as it is.
export async function removeCoupon(owner: CartOwner, code: string): Promise<Cart> {
  const { couponCodes } = await cartRepository.findCart(owner);
  await cartRepository.saveCouponCodes(
    owner,
    couponCodes.filter((applied) => applied !== code),
  );
  return getCart(owner);
}

export async function applyGiftCard(owner: CartOwner, code: string): Promise<Cart> {
  const { items } = await getCart(owner);
  if (items.length === 0) throw new EmptyCartError(EMPTY_CART_MESSAGE);
  const { giftCardIds } = await cartRepository.findCart(owner);
  const updated = await giftCardsService.addGiftCardId(giftCardIds, code, getBuyerId(owner));
  await cartRepository.saveGiftCardIds(owner, updated);
  return getCart(owner);
}

// Removing a card that isn't on the cart leaves the cart as it is.
export async function removeGiftCard(owner: CartOwner, id: string): Promise<Cart> {
  const { giftCardIds } = await cartRepository.findCart(owner);
  await cartRepository.saveGiftCardIds(
    owner,
    giftCardIds.filter((applied) => applied !== id),
  );
  return getCart(owner);
}
