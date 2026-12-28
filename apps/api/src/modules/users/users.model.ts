import { model, Schema, type InferSchemaType } from "mongoose";
import { ROLES } from "./users.constants.ts";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    // select: false: left out of every read that doesn't ask for it by name.
    passwordHash: { type: String, select: false },
    role: { type: String, enum: ROLES, required: true, default: "CUSTOMER" },
    phone: { type: String, trim: true },
    // LATER: structured address (line, city, state, pincode).
    address: { type: String, trim: true },
  },
  { timestamps: true },
);

export type UserFields = InferSchemaType<typeof userSchema>;

export const UserModel = model("User", userSchema);
