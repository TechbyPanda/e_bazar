import type { Product } from "@repo/shared";
import type { Order, OrderItem } from "@/features/orders/orders.types";

export type AdminProduct = Pick<
  Product,
  "id" | "name" | "description" | "pricePaise" | "imageUrl" | "stock"
> & { isHidden: boolean };

export type AdminOrder = Omit<
  Order,
  "items" | "subtotalPaise" | "discounts" | "giftCards" | "channel" | "payBy"
> & {
  /** ISO 8601, UTC. */
  createdAt: string;
  /** The store that sold it; null for an online order. */
  store: { name: string } | null;
  items: Pick<OrderItem, "productId" | "name" | "quantity">[];
};

export type AdminSummary = {
  orderCount: number;
  salesPaise: number;
  productCount: number;
  customerCount: number;
  lowStock: Pick<AdminProduct, "id" | "name" | "stock">[];
};

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  /** ISO 8601, UTC. */
  createdAt: string;
  orderCount: number;
};

export type Page<TItem> = {
  items: TItem[];
  page: number;
  total: number;
  totalPages: number;
};

export type ProductDetailsInput = Pick<
  AdminProduct,
  "name" | "description" | "pricePaise" | "imageUrl"
>;

export type ProductField = "name" | "description" | "price" | "imageUrl" | "stock";

// The product form exactly as typed, so a failed save can show it again.
export type ProductFormValues = Record<ProductField, string>;
export type ProductFieldErrors = Partial<Record<ProductField, string>>;

export type ProductFormState = {
  error: string | null;
  fieldErrors: ProductFieldErrors;
  /** null until the first failed save. */
  values: ProductFormValues | null;
};

// What the small forms in a table row hand back: a problem, or what was done.
export type RowActionState = { error: string | null; done: string | null };
