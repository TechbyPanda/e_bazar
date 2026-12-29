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

// What the admin sees: hidden products too, and whether they are hidden.
export type AdminProduct = Product & { isHidden: boolean };

export type ProductDetails = Pick<Product, "name" | "description" | "pricePaise" | "imageUrl">;
export type NewProduct = ProductDetails & Pick<Product, "stock">;

const PRODUCT_FIELDS = "name description pricePaise imageUrl stock createdAt";
const ADMIN_PRODUCT_FIELDS = `${PRODUCT_FIELDS} isHidden`;
// $ne: products saved before the field existed are visible.
const IN_SHOP = { isHidden: { $ne: true } };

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

function toAdminProduct(doc: ProductDocument & { isHidden?: boolean | undefined }): AdminProduct {
  return { ...toProduct(doc), isHidden: doc.isHidden ?? false };
}

type SearchOption = { search?: string | undefined };

// Shared by the list and the count, so the pager's total always describes the listed products.
// LATER: ignore accents ("é" matches "e"), and an index-friendly search once there are many products.
function buildNameFilter({ search }: SearchOption) {
  return search ? { name: { $regex: escapeRegex(search), $options: "i" } } : {};
}

function buildShopFilter(option: SearchOption) {
  return { ...buildNameFilter(option), ...IN_SHOP };
}

// Every function down to findProductsByIds is for the shop, so it leaves hidden products out.

// skip: how many of the newest products to pass over (0 = start at the newest).
export async function listProducts({
  skip = 0,
  limit,
  search,
}: SearchOption & {
  skip?: number;
  limit: number;
}): Promise<Product[]> {
  const docs = await ProductModel.find(buildShopFilter({ search }))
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
  const doc = await ProductModel.findOne({ _id: id, ...IN_SHOP })
    .select(PRODUCT_FIELDS)
    .lean();
  return doc ? toProduct(doc) : null;
}

export function countProducts({ search }: SearchOption = {}): Promise<number> {
  return ProductModel.countDocuments(buildShopFilter({ search }));
}

// Products whose id is in the list; ids with no product in the shop are simply missing from the result.
export async function findProductsByIds(ids: string[]): Promise<Product[]> {
  const docs = await ProductModel.find({
    _id: { $in: ids.filter((id) => isValidObjectId(id)) },
    ...IN_SHOP,
  })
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

export async function listAdminProducts({
  skip,
  limit,
  search,
}: SearchOption & { skip: number; limit: number }): Promise<AdminProduct[]> {
  const docs = await ProductModel.find(buildNameFilter({ search }))
    .select(ADMIN_PRODUCT_FIELDS)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  return docs.map(toAdminProduct);
}

export function countAdminProducts({ search }: SearchOption = {}): Promise<number> {
  return ProductModel.countDocuments(buildNameFilter({ search }));
}

export async function findAdminProductById(id: string): Promise<AdminProduct | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await ProductModel.findById(id).select(ADMIN_PRODUCT_FIELDS).lean();
  return doc ? toAdminProduct(doc) : null;
}

export async function createProduct(product: NewProduct): Promise<AdminProduct> {
  return toAdminProduct((await ProductModel.create(product)).toObject());
}

// null: no such product.
export async function updateProduct(
  id: string,
  changes: Partial<ProductDetails> & { isHidden?: boolean },
): Promise<AdminProduct | null> {
  const doc = await ProductModel.findByIdAndUpdate(
    id,
    { $set: changes },
    { returnDocument: "after", runValidators: true },
  )
    .select(ADMIN_PRODUCT_FIELDS)
    .lean();
  return doc ? toAdminProduct(doc) : null;
}

// Atomic, like decrementStock: adds to whatever the stock is now, so a sale at the same moment isn't lost.
// null: no such product, or the change would take the stock below 0 (nothing changed).
export async function changeStock(id: string, change: number): Promise<AdminProduct | null> {
  const doc = await ProductModel.findOneAndUpdate(
    { _id: id, stock: { $gte: -change } },
    { $inc: { stock: change } },
    { returnDocument: "after" },
  )
    .select(ADMIN_PRODUCT_FIELDS)
    .lean();
  return doc ? toAdminProduct(doc) : null;
}

// Products in the shop with at most `maxStock` units left, the emptiest first.
export async function listLowStock(maxStock: number, limit: number): Promise<AdminProduct[]> {
  const docs = await ProductModel.find({ stock: { $lte: maxStock }, ...IN_SHOP })
    .select(ADMIN_PRODUCT_FIELDS)
    .sort({ stock: 1, _id: 1 })
    .limit(limit)
    .lean();
  return docs.map(toAdminProduct);
}

// Also of products that were taken out of the shop: an old order still shows its picture.
export async function findImageUrls(ids: string[]): Promise<Map<string, string>> {
  const docs = await ProductModel.find({ _id: { $in: ids } })
    .select("imageUrl")
    .lean();
  return new Map(docs.map((doc) => [doc._id.toString(), doc.imageUrl]));
}
