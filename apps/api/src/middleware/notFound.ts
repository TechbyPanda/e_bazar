import type { RequestHandler } from "express";
import { NotFoundError } from "../errors/AppError.ts";

// Registered after every router, so reaching it means no route matched.
export const notFound: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.path} not found`));
};
