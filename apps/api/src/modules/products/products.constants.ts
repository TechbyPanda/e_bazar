export const PRODUCT_NOT_FOUND_MESSAGE = "Product not found";

export const NAME_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 2000;
export const IMAGE_URL_MAX_LENGTH = 2048;
// ₹1,00,000. Keeps cart and order totals within GraphQL's Int (about ₹2.1 crore).
export const MAX_PRICE_PAISE = 1_00_000_00;
export const MAX_STOCK_CHANGE = 10_000;

// Caps the work one request can ask of the database (the search runs as a regular expression).
export const SEARCH_MAX_LENGTH = 100;

// Shown when a cart or an order asks for more than is in stock.
export function outOfStockMessage(productName: string, stock: number) {
  return stock === 0 ? `${productName} is out of stock` : `Only ${stock} left of ${productName}`;
}

// Shown to the admin when taking out more than there is.
export function notEnoughStockMessage(stock: number) {
  return `There ${stock === 1 ? "is" : "are"} only ${stock} in stock`;
}
