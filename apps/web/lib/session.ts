import { cookies } from "next/headers";
import { env } from "@/config/env";

export const ACCESS_COOKIE = "access";
export const REFRESH_COOKIE = "refresh";
// Which customer this till is serving (store staff only). Not a secret: the API checks that it is one of this store's.
const WALK_IN_COOKIE = "walk-in";
const WALK_IN_MAX_AGE_SECONDS = 12 * 60 * 60;
const ID_PATTERN = /^[a-f\d]{24}$/;
// The API's tokens use only these characters. Anything else was tampered with and could break the request header.
const TOKEN_PATTERN = /^[\w.-]+$/;
// The cookie goes a little before the token does, so a token never expires on its way to the API.
const EXPIRY_MARGIN_SECONDS = 30;

// What the API answers to signIn, signUp and refreshSession. Dates are ISO 8601.
export type SessionTokens = {
  accessToken: string;
  accessExpiresAt: string;
  refreshToken: string;
  refreshExpiresAt: string;
};

export const SESSION_TOKEN_FIELDS = "accessToken accessExpiresAt refreshToken refreshExpiresAt";

function toCookie(name: string, value: string, expiresAt: string) {
  const secondsLeft = Math.floor((Date.parse(expiresAt) - Date.now()) / 1000);
  return {
    name,
    value,
    // Counted from now, so a wrong clock on the visitor's computer doesn't matter.
    maxAge: secondsLeft - EXPIRY_MARGIN_SECONDS,
    path: "/",
    // Browser JavaScript can't read it, so an injected script can't steal the session.
    httpOnly: true,
    // Not sent with form posts from other sites (CSRF).
    sameSite: "lax" as const,
    secure: env.IS_PRODUCTION,
  };
}

export function toSessionCookies(tokens: SessionTokens) {
  return [
    toCookie(ACCESS_COOKIE, tokens.accessToken, tokens.accessExpiresAt),
    toCookie(REFRESH_COOKIE, tokens.refreshToken, tokens.refreshExpiresAt),
  ];
}

// proxy.ts has already renewed it if it had run out.
export async function getAccessToken(): Promise<string | undefined> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  return token && TOKEN_PATTERN.test(token) ? token : undefined;
}

export async function getRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

// Only in Server Actions: a page can't set cookies while it renders.
export async function saveSession(tokens: SessionTokens): Promise<void> {
  const store = await cookies();
  for (const cookie of toSessionCookies(tokens)) store.set(cookie);
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
  store.delete(WALK_IN_COOKIE);
}

export async function getWalkInId(): Promise<string | undefined> {
  const id = (await cookies()).get(WALK_IN_COOKIE)?.value;
  return id && ID_PATTERN.test(id) ? id : undefined;
}

// Only in Server Actions, like saveSession.
export async function saveWalkInId(id: string): Promise<void> {
  (await cookies()).set({
    name: WALK_IN_COOKIE,
    value: id,
    maxAge: WALK_IN_MAX_AGE_SECONDS,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: env.IS_PRODUCTION,
  });
}

export async function clearWalkInId(): Promise<void> {
  (await cookies()).delete(WALK_IN_COOKIE);
}
