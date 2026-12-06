import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError, type ErrorDetail } from "../errors/AppError.ts";
import { ERROR_CODES } from "../errors/errorCodes.ts";

const INVALID_QUERY_MESSAGE = "Invalid query";
const UNKNOWN_QUERY_KEY_MESSAGE = "Unknown query parameter";

// One detail per field; an unknown-keys issue names several keys, so it becomes one detail per key.
function toDetails(error: z.ZodError): ErrorDetail[] {
  return error.issues.flatMap((issue) =>
    issue.code === "unrecognized_keys"
      ? issue.keys.map((key) => ({
          field: [...issue.path, key].join("."),
          message: UNKNOWN_QUERY_KEY_MESSAGE,
        }))
      : [{ field: issue.path.join("."), message: issue.message }],
  );
}

// Parsed values go on res.locals.query: Express 5's req.query is a read-only getter.
// Throws instead of responding, so the error handler stays the only writer of error responses.
export function validateQuery(schema: z.ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        INVALID_QUERY_MESSAGE,
        toDetails(result.error),
      );
    }
    res.locals.query = result.data;
    next();
  };
}
