import { isValidObjectId, type Types } from "mongoose";
import { escapeRegex } from "./escapeRegex.ts";
import { ProductModel, type ProductFields } from "./products.model.ts";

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

type ProductDocument = Pick<
  ProductFields,
  "name" | "description" | "pricePaise" | "imageUrl" | "stock" | "createdAt"
> & { _id: Types.ObjectId };

function toProduct(doc: ProductDocument): Product {
  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    pricePaise: doc.pricePaise,
    imageUrl: doc.imageUrl,
    stock: doc.stock,
    createdAt: doc.createdAt,
  };
}

type SearchOption = { search?: string | undefined };

// Shared by the list and the count, so the pager's total always describes the listed products.
// LATER: ignore accents ("é" matches "e"), and an index-friendly search once there are many products.
function buildFilter({ search }: SearchOption) {
  return search ? { name: { $regex: escapeRegex(search), $options: "i" } } : {};
}

// skip: how many of the newest products to pass over (0 = start at the newest).
export async function listProducts({
  skip = 0,
  limit,
  search,
}: SearchOption & {
  skip?: number;
  limit: number;
}): Promise<Product[]> {
  const docs = await ProductModel.find(buildFilter({ search }))
    .select(PRODUCT_FIELDS)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return docs.map(toProduct);
}

// An id that can't be an ObjectId (e.g. "abc") matches no product, so it isn't an error here.
export async function findProductById(id: string): Promise<Product | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await ProductModel.findById(id).select(PRODUCT_FIELDS).lean();
  return doc ? toProduct(doc) : null;
}

export function countProducts({ search }: SearchOption = {}): Promise<number> {
  return ProductModel.countDocuments(buildFilter({ search }));
}

// Products whose id is in the list; ids with no product are simply missing from the result.
export async function findProductsByIds(ids: string[]): Promise<Product[]> {
  const docs = await ProductModel.find({ _id: { $in: ids.filter((id) => isValidObjectId(id)) } })
    .select(PRODUCT_FIELDS)
    .lean();
  return docs.map(toProduct);
}

// Atomic: reduces stock only if at least `quantity` is left. false = not enough stock (nothing changed).
export async function decrementStock(id: string, quantity: number): Promise<boolean> {
  const result = await ProductModel.updateOne(
    { _id: id, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
  );
  return result.modifiedCount === 1;
}
