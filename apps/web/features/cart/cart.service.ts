import type { Cart } from "@/features/cart/cart.types";
import { postGraphql } from "@/lib/graphql";

const CART_FIELDS =
  "itemCount subtotalPaise totalPaise payablePaise giftCards { id last4 amountPaise problem } discounts { code amountPaise problem } items { quantity lineTotalPaise product { id name pricePaise imageUrl stock } }";

const CART_QUERY = `query Cart { cart { ${CART_FIELDS} } }`;
const ADD_TO_CART_MUTATION = `mutation AddToCart($productId: ID!) { addToCart(productId: $productId) { itemCount } }`;
const UPDATE_CART_ITEM_MUTATION = `mutation UpdateCartItem($productId: ID!, $quantity: Int!) { updateCartItem(productId: $productId, quantity: $quantity) { itemCount } }`;
const REMOVE_FROM_CART_MUTATION = `mutation RemoveFromCart($productId: ID!) { removeFromCart(productId: $productId) { itemCount } }`;

export async function getCart(): Promise<Cart> {
  const data = await postGraphql<{ cart: Cart }>("cart", CART_QUERY);
  return data.cart;
}

export async function addToCart(productId: string): Promise<void> {
  await postGraphql("add to cart", ADD_TO_CART_MUTATION, { productId });
}

export async function updateCartItem(productId: string, quantity: number): Promise<void> {
  await postGraphql("update cart item", UPDATE_CART_ITEM_MUTATION, { productId, quantity });
}

export async function removeFromCart(productId: string): Promise<void> {
  await postGraphql("remove from cart", REMOVE_FROM_CART_MUTATION, { productId });
}
