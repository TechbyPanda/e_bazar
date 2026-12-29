import type { Product } from "@repo/shared";
import type { Totals } from "@/features/discounts/discounts.types";

export type CartItem = {
  product: Pick<Product, "id" | "name" | "pricePaise" | "imageUrl" | "stock">;
  quantity: number;
  lineTotalPaise: number;
};

export type Cart = Totals & {
  items: CartItem[];
  itemCount: number;
};

// What a cart Server Action hands back to its form: null = nothing to show, otherwise a message.
export type CartActionState = { error: string | null; added: boolean };
