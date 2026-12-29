"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { ADMIN_PRODUCT_LABELS, PRODUCT_FORM_ERRORS } from "@/features/admin/admin.constants";
import {
  adjustStock,
  advanceOrder,
  createProduct,
  setProductHidden,
  updateProduct,
} from "@/features/admin/admin.service";
import type { ProductFormState } from "@/features/admin/admin.types";
import type { RowActionState } from "@/types/shared.types";
import { parseProductForm } from "@/features/admin/utils/parseProductForm";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { toErrorMessage } from "@/lib/toErrorMessage";

// The API checks the admin role on each of these; an action can be called without opening the page.

const STOCK_CHANGE = /^[+-]?\d{1,5}$/;

// The shop shows the same products, so every page is refreshed.
function refreshPages() {
  revalidatePath("/", "layout");
}

// Adds a product, or changes the one in the hidden `id` field.
export async function saveProductAction(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const id = formData.get("id");
  const values = {
    name: String(formData.get("name")),
    description: String(formData.get("description")),
    price: String(formData.get("price")),
    imageUrl: String(formData.get("imageUrl")),
    // The edit form has no stock field: stock only changes through adjustStock.
    stock: String(formData.get("stock") ?? "0"),
  };
  const { input, fieldErrors } = parseProductForm(values);
  if (!input) return { error: null, fieldErrors, values };

  try {
    const { stock, ...details } = input;
    if (typeof id === "string") await updateProduct(id, details);
    else await createProduct({ ...details, stock });
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminProducts);
    return { error: toErrorMessage(error), fieldErrors: {}, values };
  }
  refreshPages();
  redirect(`${ROUTES.adminProducts}?saved=1`);
}

export async function adjustStockAction(
  _previous: RowActionState,
  formData: FormData,
): Promise<RowActionState> {
  const change = String(formData.get("change")).trim();
  if (!STOCK_CHANGE.test(change) || Number(change) === 0) {
    return { error: PRODUCT_FORM_ERRORS.stockChange, done: null };
  }

  let stock: number;
  try {
    stock = await adjustStock(String(formData.get("id")), Number(change));
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminProducts);
    return { error: toErrorMessage(error), done: null };
  }
  refreshPages();
  return { error: null, done: ADMIN_PRODUCT_LABELS.stockNow(stock) };
}

export async function setProductHiddenAction(
  _previous: RowActionState,
  formData: FormData,
): Promise<RowActionState> {
  try {
    await setProductHidden(String(formData.get("id")), formData.get("isHidden") === "true");
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminProducts);
    return { error: toErrorMessage(error), done: null };
  }
  refreshPages();
  return { error: null, done: null };
}

export async function advanceOrderAction(
  _previous: RowActionState,
  formData: FormData,
): Promise<RowActionState> {
  const to = formData.get("to") === "delivered" ? "delivered" : "shipped";
  try {
    await advanceOrder(String(formData.get("id")), to);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminOrders);
    return { error: toErrorMessage(error), done: null };
  }
  refreshPages();
  return { error: null, done: null };
}
