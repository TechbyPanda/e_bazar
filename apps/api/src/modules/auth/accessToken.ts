import { jwtVerify, SignJWT } from "jose";
import { env } from "#config/env";
import { ACCESS_TOKEN_DURATION_MS } from "./auth.constants.ts";

// The access token is a JWT: signed, so the API can check it without asking the database. Anyone can read what is
// inside, so it holds only the user's id.

const ALGORITHM = "HS256";
const secret = new TextEncoder().encode(env.JWT_SECRET);

export async function createAccessToken(userId: string) {
  const expiresAt = new Date(Date.now() + ACCESS_TOKEN_DURATION_MS);
  const token = await new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(userId)
    .setExpirationTime(expiresAt)
    .sign(secret);
  return { token, expiresAt };
}

// Returns the user's id. null: changed, signed with another key, or expired.
export async function verifyAccessToken(token: string): Promise<string | null> {
  try {
    // Naming the algorithm stops a token from choosing a weaker one, or none, for itself.
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [ALGORITHM],
      requiredClaims: ["sub", "exp"],
    });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
