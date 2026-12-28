export const ROLES = ["CUSTOMER", "ADMIN", "STORE_STAFF", "ANALYTICS"] as const;
export type Role = (typeof ROLES)[number];

export const SIGN_IN_REQUIRED_MESSAGE = "Sign in required";
export const ADMIN_REQUIRED_MESSAGE = "Only an admin can do this";
