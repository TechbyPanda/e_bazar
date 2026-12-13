import { GENERIC_ERROR_MESSAGE, SHOWN_ERROR_CODES } from "@/features/cart/cart.constants";
import { GraphqlRequestError } from "@/lib/graphql";

function isShownCode(code: string | undefined): boolean {
  return SHOWN_ERROR_CODES.some((shown) => shown === code);
}

// The API's own message for expected failures ("Only 2 left of Tote"); a generic one for anything else,
// which is also logged on the server so it isn't lost.
export function toErrorMessage(error: unknown): string {
  if (error instanceof GraphqlRequestError && isShownCode(error.code)) return error.apiMessage;
  console.error(error);
  return GENERIC_ERROR_MESSAGE;
}
