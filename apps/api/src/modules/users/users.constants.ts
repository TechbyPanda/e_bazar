// The one buyer that stands in for "the signed-in user" until sign-in exists (seeded by db/seed.ts).
// LATER: remove with real auth.
export const DEMO_USER_ID = "000000000000000000000001";

export const ROLES = ["CUSTOMER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const SIGN_IN_REQUIRED_MESSAGE = "Sign in required";
