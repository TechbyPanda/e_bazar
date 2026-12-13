// The JSON the API sends for products (docs/backend/api/products.md).

export type Product = {
  id: string;
  name: string;
  description: string;
  /** Price in paise, a whole number (44900 = ₹449.00). */
  pricePaise: number;
  imageUrl: string;
  /** Units available; 0 means out of stock. */
  stock: number;
  /** ISO 8601, UTC. */
  createdAt: string;
};

export type ProductListResponse = {
  items: Product[];
  page: number;
  limit: number;
  /** Number of products in the whole list. */
  total: number;
  /** ceil(total / limit); 0 when there are no products. */
  totalPages: number;
};
