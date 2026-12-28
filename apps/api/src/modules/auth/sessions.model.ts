import { model, Schema } from "mongoose";

const sessionSchema = new Schema(
  {
    // A hash, never the token itself: a leaked database can't be used to sign in.
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // MongoDB deletes the session once this time has passed (checked about once a minute).
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);

export const SessionModel = model("Session", sessionSchema);
