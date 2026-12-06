import { ProductModel } from "./products.model.ts";

// What the API returns for a product: no `_id`, `__v` or `updatedAt`.
export type Product = {
  id: string;
  name: string;
  description: string;
  pricePaise: number;
  imageUrl: string;
  stock: number;
  createdAt: Date;
};

const PRODUCT_FIELDS = "name description pricePaise imageUrl stock createdAt";

export async function listProducts({ limit }: { limit: number }): Promise<Product[]> {
  const docs = await ProductModel.find()
    .select(PRODUCT_FIELDS)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .lean();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    pricePaise: doc.pricePaise,
    imageUrl: doc.imageUrl,
    stock: doc.stock,
    createdAt: doc.createdAt,
  }));
}
