import type { Types } from "mongoose";
import { isDuplicateKeyError } from "#errors/isDuplicateKeyError";
import { StoreModel } from "./stores.model.ts";

export type Store = {
  id: string;
  name: string;
  isActive: boolean;
};

function toStore(doc: { _id: Types.ObjectId; name: string; isActive: boolean }): Store {
  return { id: doc._id.toString(), name: doc.name, isActive: doc.isActive };
}

export async function listStores(): Promise<Store[]> {
  const docs = await StoreModel.find().sort({ name: 1 }).lean();
  return docs.map(toStore);
}

export async function findStoreById(id: string): Promise<Store | null> {
  const doc = await StoreModel.findById(id).lean();
  return doc ? toStore(doc) : null;
}

// null: the name is taken.
export async function createStore(name: string): Promise<Store | null> {
  try {
    return toStore((await StoreModel.create({ name })).toObject());
  } catch (error) {
    if (isDuplicateKeyError(error)) return null;
    throw error;
  }
}

export async function setStoreActive(id: string, isActive: boolean): Promise<Store | null> {
  const doc = await StoreModel.findByIdAndUpdate(
    id,
    { $set: { isActive } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toStore(doc) : null;
}
