import type { Types } from "mongoose";
import { RefreshTokenModel } from "./refreshTokens.model.ts";

export type RefreshToken = {
  familyId: string;
  userId: string;
  replacedAt: Date;
};

type RefreshTokenDocument = {
  familyId: string;
  userId: Types.ObjectId;
  replacedAt?: Date | null;
};

function toRefreshToken(doc: RefreshTokenDocument, now: Date): RefreshToken {
  return {
    familyId: doc.familyId,
    userId: doc.userId.toString(),
    // Only signing out reads an unused token, and it doesn't look at this.
    replacedAt: doc.replacedAt ?? now,
  };
}

export async function createRefreshToken(token: {
  tokenHash: string;
  familyId: string;
  userId: string;
  expiresAt: Date;
}): Promise<void> {
  await RefreshTokenModel.create(token);
}

// Atomic: of two requests with the same token, only one gets it here. null: unknown, expired or already replaced.
export async function markReplaced(tokenHash: string, now: Date): Promise<RefreshToken | null> {
  const doc = await RefreshTokenModel.findOneAndUpdate(
    { tokenHash, replacedAt: null, expiresAt: { $gt: now } },
    { $set: { replacedAt: now } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toRefreshToken(doc, now) : null;
}

// Replaced or not. Checks the time too: MongoDB removes expired tokens with a delay.
export async function findRefreshToken(tokenHash: string, now: Date): Promise<RefreshToken | null> {
  const doc = await RefreshTokenModel.findOne({ tokenHash, expiresAt: { $gt: now } }).lean();
  return doc ? toRefreshToken(doc, now) : null;
}

export async function deleteFamily(familyId: string): Promise<void> {
  await RefreshTokenModel.deleteMany({ familyId });
}

export async function deleteRefreshTokensOfUser(userId: string): Promise<void> {
  await RefreshTokenModel.deleteMany({ userId });
}
