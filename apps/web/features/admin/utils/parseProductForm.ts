import {
  DESCRIPTION_MAX_LENGTH,
  MAX_PRICE_RUPEES,
  MAX_STOCK_CHANGE,
  NAME_MAX_LENGTH,
  PRODUCT_FORM_ERRORS,
} from "@/features/admin/admin.constants";
import type {
  ProductDetailsInput,
  ProductFieldErrors,
  ProductFormValues,
} from "@/features/admin/admin.types";

const PAISE_PER_RUPEE = 100;
const RUPEES = /^(\d{1,6})(?:\.(\d{1,2}))?$/;
const WHOLE_NUMBER = /^\d{1,5}$/;

/** "1,299.5" → 129950. null when it isn't a price. No decimal maths: 19.99 * 100 is 1998.9999999999998. */
export function parsePrice(text: string): number | null {
  const match = RUPEES.exec(text.replace(/[₹,\s]/g, ""));
  if (!match) return null;
  const [, rupees = "0", paise = ""] = match;
  const pricePaise = Number(rupees) * PAISE_PER_RUPEE + Number(paise.padEnd(2, "0"));
  return pricePaise >= 1 && pricePaise <= MAX_PRICE_RUPEES * PAISE_PER_RUPEE ? pricePaise : null;
}

/** 129950 → "1299.50", to fill the price box. */
export function toPriceText(pricePaise: number): string {
  return (pricePaise / PAISE_PER_RUPEE).toFixed(2);
}

function isHttpsLink(text: string) {
  return URL.canParse(text) && new URL(text).protocol === "https:";
}

type ParsedProduct =
  | { input: ProductDetailsInput & { stock: number }; fieldErrors: null }
  | { input: null; fieldErrors: ProductFieldErrors };

/** Checks what was typed, one message per field. The API checks again; this is for the person's sake. */
export function parseProductForm(values: ProductFormValues): ParsedProduct {
  const name = values.name.trim();
  const description = values.description.trim();
  const imageUrl = values.imageUrl.trim();
  const stockText = values.stock.trim();
  const pricePaise = parsePrice(values.price);
  const fieldErrors: ProductFieldErrors = {};

  if (!name) fieldErrors.name = PRODUCT_FORM_ERRORS.nameRequired;
  else if (name.length > NAME_MAX_LENGTH) fieldErrors.name = PRODUCT_FORM_ERRORS.nameTooLong;
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    fieldErrors.description = PRODUCT_FORM_ERRORS.descriptionTooLong;
  }
  if (pricePaise === null) fieldErrors.price = PRODUCT_FORM_ERRORS.price;
  if (!isHttpsLink(imageUrl)) fieldErrors.imageUrl = PRODUCT_FORM_ERRORS.imageUrl;
  if (!WHOLE_NUMBER.test(stockText) || Number(stockText) > MAX_STOCK_CHANGE) {
    fieldErrors.stock = PRODUCT_FORM_ERRORS.stock;
  }

  if (pricePaise === null || Object.keys(fieldErrors).length > 0) {
    return { input: null, fieldErrors };
  }
  return {
    input: { name, description, pricePaise, imageUrl, stock: Number(stockText) },
    fieldErrors: null,
  };
}
