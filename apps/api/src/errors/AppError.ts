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

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, ERROR_CODES.VALIDATION_ERROR, message);
    this.name = "ValidationError";
  }
}

export class UnauthenticatedError extends AppError {
  constructor(message: string) {
    super(401, ERROR_CODES.UNAUTHENTICATED, message);
    this.name = "UnauthenticatedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(403, ERROR_CODES.FORBIDDEN, message);
    this.name = "ForbiddenError";
  }
}

export class InvalidCredentialsError extends AppError {
  constructor(message: string) {
    super(401, ERROR_CODES.INVALID_CREDENTIALS, message);
    this.name = "InvalidCredentialsError";
  }
}

export class AccountDisabledError extends AppError {
  constructor(message: string) {
    super(403, ERROR_CODES.ACCOUNT_DISABLED, message);
    this.name = "AccountDisabledError";
  }
}

export class EmailTakenError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.EMAIL_TAKEN, message);
    this.name = "EmailTakenError";
  }
}

export class OutOfStockError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.OUT_OF_STOCK, message);
    this.name = "OutOfStockError";
  }
}

export class EmptyCartError extends AppError {
  constructor(message: string) {
    super(400, ERROR_CODES.EMPTY_CART, message);
    this.name = "EmptyCartError";
  }
}

export class WalkInRequiredError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.WALK_IN_REQUIRED, message);
    this.name = "WalkInRequiredError";
  }
}

export class CouponInvalidError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.COUPON_INVALID, message);
    this.name = "CouponInvalidError";
  }
}

export class CouponNotCombinableError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.COUPON_NOT_COMBINABLE, message);
    this.name = "CouponNotCombinableError";
  }
}

export class GiftCardInvalidError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.GIFT_CARD_INVALID, message);
    this.name = "GiftCardInvalidError";
  }
}

export class PriceChangedError extends AppError {
  constructor(message: string) {
    super(409, ERROR_CODES.PRICE_CHANGED, message);
    this.name = "PriceChangedError";
  }
}

// The gateway didn't answer or refused. Nothing was paid.
export class PaymentGatewayError extends AppError {
  constructor(message: string) {
    super(502, ERROR_CODES.PAYMENT_GATEWAY_ERROR, message);
    this.name = "PaymentGatewayError";
  }
}
