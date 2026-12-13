import type { Product } from "@repo/shared";

export type CartItem = {
  product: Pick<Product, "id" | "name" | "pricePaise" | "imageUrl" | "stock">;
  quantity: number;
  lineTotalPaise: number;
};

export type Cart = {
  items: CartItem[];
  itemCount: number;
  totalPaise: number;
};

// What a cart Server Action hands back to its form: null = nothing to show, otherwise a message.
export type CartActionState = { error: string | null; added: boolean };
