import { isValidObjectId } from "mongoose";
import { ForbiddenError, NotFoundError, WalkInRequiredError } from "#errors/AppError";
import type { CartOwner } from "#modules/cart/cart.repository";
import type { User } from "#modules/users/users.repository";
import { requireUser } from "#modules/users/users.service";
import {
  STORE_STAFF_REQUIRED_MESSAGE,
  WALK_IN_NOT_FOUND_MESSAGE,
  WALK_IN_REQUIRED_MESSAGE,
} from "./walkIns.constants.ts";
import type { WalkIn } from "./walkIns.repository.ts";
import * as walkInsRepository from "./walkIns.repository.ts";

export type StoreStaff = User & { storeId: string };

export function requireStoreStaff(user: User | null): StoreStaff {
  const { storeId, ...signedIn } = requireUser(user);
  if (signedIn.role !== "STORE_STAFF" || !storeId) {
    throw new ForbiddenError(STORE_STAFF_REQUIRED_MESSAGE);
  }
  return { ...signedIn, storeId };
}

// The walk-in this request is for. Throws when none is named, or it isn't an open one of this store.
export async function requireWalkIn(staff: StoreStaff, walkInId: string | null): Promise<WalkIn> {
  const walkIn = isValidObjectId(walkInId)
    ? await walkInsRepository.findOpenWalkIn(String(walkInId), staff.storeId)
    : null;
  if (!walkIn) throw new WalkInRequiredError(WALK_IN_REQUIRED_MESSAGE);
  return walkIn;
}

// Whose cart a request changes: a shopper's own, or, for store staff, that of the customer they are serving.
export async function findCartOwner(
  user: User | null,
  walkInId: string | null,
): Promise<CartOwner> {
  const signedIn = requireUser(user);
  if (signedIn.role !== "STORE_STAFF") return { type: "user", id: signedIn.id };
  const walkIn = await requireWalkIn(requireStoreStaff(signedIn), walkInId);
  return { type: "walkIn", id: walkIn.id };
}

export async function closeWalkIn(staff: StoreStaff, id: string): Promise<void> {
  const closed = await walkInsRepository.closeWalkIn(id, staff.storeId);
  if (!closed) throw new NotFoundError(WALK_IN_NOT_FOUND_MESSAGE);
}
