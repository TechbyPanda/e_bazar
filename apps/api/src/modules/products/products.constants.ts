export const PRODUCT_NOT_FOUND_MESSAGE = "Product not found";

// Shown when a cart or an order asks for more than is in stock.
export function outOfStockMessage(productName: string, stock: number) {
  return stock === 0 ? `${productName} is out of stock` : `Only ${stock} left of ${productName}`;
}
