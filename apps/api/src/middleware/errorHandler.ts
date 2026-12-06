import type { ErrorRequestHandler, Response } from "express";
import { AppError, type ErrorDetail } from "../errors/AppError.ts";
import { ERROR_CODES, INTERNAL_ERROR_MESSAGE, type ErrorCode } from "../errors/errorCodes.ts";

function sendError(
  res: Response,
  status: number,
  code: ErrorCode,
  message: string,
  details: ErrorDetail[] = [],
) {
  res.status(status).json({ error: { code, message, details } });
}

// express.json() failures, identified by the `type` the body parser sets on its errors.
const BODY_PARSER_ERRORS: Record<string, { status: number; code: ErrorCode; message: string }> = {
  "entity.parse.failed": {
    status: 400,
    code: ERROR_CODES.INVALID_JSON,
    message: "Request body is not valid JSON",
  },
  "entity.too.large": {
    status: 413,
    code: ERROR_CODES.PAYLOAD_TOO_LARGE,
    message: "Request body is too large",
  },
};

function getBodyParserError(err: unknown) {
  if (typeof err !== "object" || err === null || !("type" in err)) return undefined;
  return typeof err.type === "string" ? BODY_PARSER_ERRORS[err.type] : undefined;
}

// The only place that writes error responses. Must stay the last middleware in app.ts.
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  // Response already started: let Express close the connection instead of writing a second one.
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    sendError(res, err.status, err.code, err.message, err.details);
    return;
  }

  const bodyParserError = getBodyParserError(err);
  if (bodyParserError) {
    sendError(res, bodyParserError.status, bodyParserError.code, bodyParserError.message);
    return;
  }

  // Replaced by the structured logger in a later milestone.
  console.error(err);
  sendError(res, 500, ERROR_CODES.INTERNAL_ERROR, INTERNAL_ERROR_MESSAGE);
};
