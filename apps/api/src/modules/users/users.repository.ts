import { isValidObjectId, mongo, type Types } from "mongoose";
import type { Role } from "./users.constants.ts";
import { UserModel, type UserFields } from "./users.model.ts";

// What the API returns for a user. The password hash is never part of it.
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string | null;
  address: string | null;
};

export type NewUser = {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
};

const USER_FIELDS = "name email role phone address";
const DUPLICATE_KEY_CODE = 11000;

type UserDocument = Pick<UserFields, "name" | "email" | "role" | "phone" | "address"> & {
  _id: Types.ObjectId;
};

function toUser(doc: UserDocument): User {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    phone: doc.phone ?? null,
    address: doc.address ?? null,
  };
}

export async function findUserById(id: string): Promise<User | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await UserModel.findById(id).select(USER_FIELDS).lean();
  return doc ? toUser(doc) : null;
}

// The only read that includes the password hash. Accounts without a password can't sign in.
export async function findUserWithPassword(
  email: string,
): Promise<{ user: User; passwordHash: string } | null> {
  const doc = await UserModel.findOne({ email }).select(`${USER_FIELDS} +passwordHash`).lean();
  return doc?.passwordHash ? { user: toUser(doc), passwordHash: doc.passwordHash } : null;
}

// null: the email is taken. The unique index decides, so two sign-ups at once can't both succeed.
export async function createUser(user: NewUser): Promise<User | null> {
  try {
    return toUser((await UserModel.create(user)).toObject());
  } catch (error) {
    if (error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY_CODE) return null;
    throw error;
  }
}

// Creates the account, or takes over the one that has this email. Returns its id.
export async function saveAdmin({
  name,
  email,
  passwordHash,
}: Omit<NewUser, "role">): Promise<string> {
  const doc = await UserModel.findOneAndUpdate(
    { email },
    { $set: { passwordHash, role: "ADMIN" }, $setOnInsert: { name } },
    { upsert: true, returnDocument: "after" },
  ).lean();
  return doc._id.toString();
}

// What the admin sees of a customer.
export type Customer = Pick<User, "id" | "name" | "email"> & { createdAt: Date };

const CUSTOMER_FILTER = { role: "CUSTOMER" } as const;

export async function listCustomers(option: { skip: number; limit: number }): Promise<Customer[]> {
  const docs = await UserModel.find(CUSTOMER_FILTER)
    .select("name email createdAt")
    .sort({ createdAt: -1, _id: -1 })
    .skip(option.skip)
    .limit(option.limit)
    .lean();
  return docs.map(({ _id, name, email, createdAt }) => ({
    id: _id.toString(),
    name,
    email,
    createdAt,
  }));
}

export function countCustomers(): Promise<number> {
  return UserModel.countDocuments(CUSTOMER_FILTER);
}
