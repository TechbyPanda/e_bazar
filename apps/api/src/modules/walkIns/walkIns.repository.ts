import type { Types } from "mongoose";
import { WalkInModel } from "./walkIns.model.ts";

export type WalkIn = {
  id: string;
  name: string;
  phone: string;
  /** Sum of the quantities in their cart. */
  itemCount: number;
  /** When they came in. */
  openedAt: Date;
};

export type NewWalkIn = { storeId: string; name: string; phone: string };

type WalkInDocument = {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  items: { quantity: number }[];
  createdAt: Date;
};

function toWalkIn(doc: WalkInDocument): WalkIn {
  return {
    id: doc._id.toString(),
    name: doc.name,
    phone: doc.phone,
    itemCount: doc.items.reduce((sum, item) => sum + item.quantity, 0),
    openedAt: doc.createdAt,
  };
}

export async function createWalkIn(walkIn: NewWalkIn): Promise<WalkIn> {
  return toWalkIn((await WalkInModel.create(walkIn)).toObject());
}

// Every function below asks for the store and for `open` in the query itself: another store's walk-in, or one that has
// ended, is simply not found.

export async function listOpenWalkIns(storeId: string): Promise<WalkIn[]> {
  const docs = await WalkInModel.find({ storeId, status: "open" }).sort({ createdAt: 1 }).lean();
  return docs.map(toWalkIn);
}

export async function findOpenWalkIn(id: string, storeId: string): Promise<WalkIn | null> {
  const doc = await WalkInModel.findOne({ _id: id, storeId, status: "open" }).lean();
  return doc ? toWalkIn(doc) : null;
}

// false: it wasn't open any more (nothing changed).
export async function closeWalkIn(id: string, storeId: string): Promise<boolean> {
  const result = await WalkInModel.updateOne(
    { _id: id, storeId, status: "open" },
    { $set: { status: "closed" } },
  );
  return result.matchedCount === 1;
}

export async function markWalkInOrdered(
  id: string,
  storeId: string,
  orderId: string,
): Promise<boolean> {
  const result = await WalkInModel.updateOne(
    { _id: id, storeId, status: "open" },
    { $set: { status: "ordered", orderId } },
  );
  return result.matchedCount === 1;
}
