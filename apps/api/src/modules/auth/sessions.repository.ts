import { SessionModel } from "./sessions.model.ts";

export async function createSession(session: {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}): Promise<void> {
  await SessionModel.create(session);
}

// Checks the time too: MongoDB removes expired sessions with a delay.
export async function findSessionUserId(tokenHash: string): Promise<string | null> {
  const doc = await SessionModel.findOne({ tokenHash, expiresAt: { $gt: new Date() } })
    .select("userId")
    .lean();
  return doc ? doc.userId.toString() : null;
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await SessionModel.deleteOne({ tokenHash });
}

export async function deleteSessionsOfUser(userId: string): Promise<void> {
  await SessionModel.deleteMany({ userId });
}
