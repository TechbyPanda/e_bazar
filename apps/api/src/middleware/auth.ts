import type { RequestHandler } from "express";
import * as authService from "#modules/auth/auth.service";
import type { User } from "#modules/users/users.repository";
import { requireAdmin, requireUser } from "#modules/users/users.service";

// What onlySignedIn and onlyAdmin leave for the controller.
export type SignedInLocals = { user: User };

function allow(check: (user: User | null) => User): RequestHandler {
  return async (req, res, next) => {
    res.locals.user = check(await authService.findUserByAuthorization(req.headers.authorization));
    next();
  };
}

// For the REST routes that aren't public; GraphQL resolvers call requireUser and requireAdmin themselves.
export const onlySignedIn = allow(requireUser);
export const onlyAdmin = allow(requireAdmin);
