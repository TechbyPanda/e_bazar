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

  // Replaced by the structured logger in a later milestone.
  console.error(err);
  sendError(res, 500, ERROR_CODES.INTERNAL_ERROR, INTERNAL_ERROR_MESSAGE);
};
