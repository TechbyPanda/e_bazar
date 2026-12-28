import { mongo } from "mongoose";

const DUPLICATE_KEY_CODE = 11000;

// A unique index refused the write: another document already has this value.
export function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY_CODE;
}
