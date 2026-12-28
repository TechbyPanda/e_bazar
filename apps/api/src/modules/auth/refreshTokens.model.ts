import { model, Schema } from "mongoose";

const refreshTokenSchema = new Schema(
  {
    // A hash, never the token itself: a leaked database can't be used to sign in.
    tokenHash: { type: String, required: true, unique: true },
    // The same for every token that comes from one sign-in, so they can all be ended together.
    familyId: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // Set when it was swapped for a new one. Kept until it expires, to notice when an old token comes back.
    replacedAt: { type: Date },
    // MongoDB deletes the token once this time has passed (checked about once a minute).
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);

export const RefreshTokenModel = model("RefreshToken", refreshTokenSchema);
