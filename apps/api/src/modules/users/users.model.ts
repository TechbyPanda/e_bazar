import { model, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    phone: { type: String, required: true, trim: true },
    // LATER: structured address (line, city, state, pincode).
    address: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export type UserFields = InferSchemaType<typeof userSchema>;

export const UserModel = model("User", userSchema);
