import { cookies } from "next/headers";
import { env } from "@/config/env";

const SESSION_COOKIE = "session";
// The API's tokens are base64url. Anything else was tampered with and could break the request header.
const TOKEN_PATTERN = /^[\w-]+$/;

export async function getSessionToken(): Promise<string | undefined> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token && TOKEN_PATTERN.test(token) ? token : undefined;
}

// Only in Server Actions: a page can't set cookies while it renders.
export async function saveSession(token: string, expiresAt: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    expires: new Date(expiresAt),
    // Browser JavaScript can't read it, so an injected script can't steal the session.
    httpOnly: true,
    // Not sent with form posts from other sites (CSRF).
    sameSite: "lax",
    secure: env.IS_PRODUCTION,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
