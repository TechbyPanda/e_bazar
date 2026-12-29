import { createHash, randomInt } from "node:crypto";
import { GIFT_CARD_ALPHABET, GIFT_CARD_CODE_LENGTH } from "./giftCards.constants.ts";

/** 16 random characters: far too many possibilities to guess. randomInt is safe for secrets, Math.random isn't. */
export function createGiftCardCode(): string {
  return Array.from(
    { length: GIFT_CARD_CODE_LENGTH },
    () => GIFT_CARD_ALPHABET[randomInt(GIFT_CARD_ALPHABET.length)],
  ).join("");
}

/** "ab12-cd34 …" → "AB12CD34…": dashes, spaces and small letters don't matter. */
export function normalizeGiftCardCode(typed: string): string {
  return typed.replace(/[\s-]/g, "").toUpperCase();
}

/** For people: four groups of four. */
export function formatGiftCardCode(code: string): string {
  return code.replace(/(.{4})(?=.)/g, "$1-");
}

// A code is worth money, so only its hash is stored. A plain sha256 is enough here: unlike a password, the code is
// random and can't be found by trying likely ones.
export function hashGiftCardCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}
