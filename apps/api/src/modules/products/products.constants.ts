export const PRODUCT_NOT_FOUND_MESSAGE = "Product not found";

// Caps the work one request can ask of the database (the search runs as a regular expression).
export const SEARCH_MAX_LENGTH = 100;

// Shown when a cart or an order asks for more than is in stock.
export function outOfStockMessage(productName: string, stock: number) {
  return stock === 0 ? `${productName} is out of stock` : `Only ${stock} left of ${productName}`;
}
