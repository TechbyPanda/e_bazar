const BEARER_PATTERN = /^Bearer (\S+)$/;

/** "Bearer abc" (the Authorization header) → "abc". */
export function readBearerToken(header: string | null | undefined): string | null {
  return BEARER_PATTERN.exec(header ?? "")?.[1] ?? null;
}
