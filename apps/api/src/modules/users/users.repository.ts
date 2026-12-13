import { isValidObjectId } from "mongoose";
import { UserModel } from "./users.model.ts";

// What the API returns for a user.
export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
};

export async function findUserById(id: string): Promise<User | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await UserModel.findById(id).select("name email phone address").lean();
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    address: doc.address,
  };
}
