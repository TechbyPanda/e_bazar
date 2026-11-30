// Stable codes the web app can switch on. Add new ones here, never inline.
export const ERROR_CODES = {
  NOT_FOUND: "NOT_FOUND",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const INTERNAL_ERROR_MESSAGE = "Something went wrong";
