import { ERROR_CODES, type ErrorCode } from "./errorCodes.ts";

export type ErrorDetail = {
  field: string;
  message: string;
};

// Known, expected failures. The error handler turns them into the standard error response.
export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details: ErrorDetail[];

  constructor(status: number, code: ErrorCode, message: string, details: ErrorDetail[] = []) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, ERROR_CODES.NOT_FOUND, message);
    this.name = "NotFoundError";
  }
}
