import { parsePrice } from "@/lib/money";
import { isImageLink } from "@/features/admin/utils/isImageLink";
import {
  DESCRIPTION_MAX_LENGTH,
  MAX_STOCK_CHANGE,
  NAME_MAX_LENGTH,
  PRODUCT_FORM_ERRORS,
} from "@/features/admin/admin.constants";
import type {
  ProductDetailsInput,
  ProductFieldErrors,
  ProductFormValues,
} from "@/features/admin/admin.types";

const WHOLE_NUMBER = /^\d{1,5}$/;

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
  if (!isImageLink(imageUrl)) fieldErrors.imageUrl = PRODUCT_FORM_ERRORS.imageUrl;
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
