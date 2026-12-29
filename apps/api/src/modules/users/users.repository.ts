import { isValidObjectId, type Types } from "mongoose";
import { isDuplicateKeyError } from "#errors/isDuplicateKeyError";
import type { Role } from "./users.constants.ts";
import { UserModel, type UserFields } from "./users.model.ts";

// What the API returns for a user. The password hash is never part of it.
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** The store a STORE_STAFF login belongs to; null for everyone else. */
  storeId: string | null;
  phone: string | null;
  address: string | null;
};

export type NewUser = {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  storeId?: string;
};

const USER_FIELDS = "name email role storeId phone address";

type UserDocument = Pick<UserFields, "name" | "email" | "role" | "phone" | "address"> & {
  _id: Types.ObjectId;
  storeId?: Types.ObjectId | null;
};

function toUser(doc: UserDocument): User {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    storeId: doc.storeId?.toString() ?? null,
    phone: doc.phone ?? null,
    address: doc.address ?? null,
  };
}

// Not for a login that was turned off: it counts as nobody.
export async function findUserById(id: string): Promise<User | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await UserModel.findOne({ _id: id, isDisabled: { $ne: true } })
    .select(USER_FIELDS)
    .lean();
  return doc ? toUser(doc) : null;
}

// The only read that includes the password hash. Accounts without a password can't sign in.
export async function findUserWithPassword(
  email: string,
): Promise<{ user: User; passwordHash: string; isDisabled: boolean } | null> {
  const doc = await UserModel.findOne({ email })
    .select(`${USER_FIELDS} isDisabled +passwordHash`)
    .lean();
  if (!doc?.passwordHash) return null;
  return { user: toUser(doc), passwordHash: doc.passwordHash, isDisabled: doc.isDisabled ?? false };
}

export async function findCustomerIdByEmail(email: string): Promise<string | null> {
  const doc = await UserModel.findOne({ email, role: "CUSTOMER" }).select("_id").lean();
  return doc?._id.toString() ?? null;
}

export async function findEmailsByIds(ids: string[]): Promise<Map<string, string>> {
  const docs = await UserModel.find({ _id: { $in: ids } })
    .select("email")
    .lean();
  return new Map(docs.map(({ _id, email }) => [_id.toString(), email]));
}

// null: the email is taken. The unique index decides, so two sign-ups at once can't both succeed.
export async function createUser(user: NewUser): Promise<User | null> {
  try {
    return toUser((await UserModel.create(user)).toObject());
  } catch (error) {
    if (isDuplicateKeyError(error)) return null;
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
    {
      $set: { passwordHash, role: "ADMIN" },
      $setOnInsert: { name },
      $unset: { storeId: "", isDisabled: "" },
    },
    { upsert: true, returnDocument: "after" },
  ).lean();
  return doc._id.toString();
}

// What the admin sees of a login made for someone who works here.
export type StaffAccount = Pick<User, "id" | "name" | "email" | "storeId">;

export async function listStaff(role: "STORE_STAFF" | "ANALYTICS"): Promise<StaffAccount[]> {
  const docs = await UserModel.find({ role }).select(USER_FIELDS).sort({ name: 1 }).lean();
  return docs.map(toUser);
}

// null: no such account, or an admin's while `exceptAdmins` is on.
export async function setPassword(
  id: string,
  passwordHash: string,
  { exceptAdmins = false } = {},
): Promise<User | null> {
  const doc = await UserModel.findOneAndUpdate(
    { _id: id, ...(exceptAdmins && { role: { $ne: "ADMIN" as const } }) },
    { $set: { passwordHash } },
    { returnDocument: "after" },
  )
    .select(USER_FIELDS)
    .lean();
  return doc ? toUser(doc) : null;
}

export async function setStoreLoginActive(storeId: string, isActive: boolean): Promise<void> {
  await UserModel.updateMany({ storeId }, { $set: { isDisabled: !isActive } });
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
