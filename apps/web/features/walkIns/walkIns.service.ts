import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ROUTES } from "@/constants/routes";
import { findCurrentUser, requireSignIn } from "@/features/auth/auth.service";
import type { CurrentUser } from "@/features/auth/auth.types";
import { getWalkInsHref } from "@/features/walkIns/utils/getWalkInsHref";
import type { WalkIn } from "@/features/walkIns/walkIns.types";
import { postGraphql } from "@/lib/graphql";
import { getWalkInId } from "@/lib/session";

const WALK_INS_QUERY = "query WalkIns { walkIns { id name phone itemCount openedAt } }";
const OPEN_MUTATION =
  "mutation OpenWalkIn($input: WalkInInput!) { openWalkIn(input: $input) { id } }";
const CLOSE_MUTATION = "mutation CloseWalkIn($id: ID!) { closeWalkIn(id: $id) }";
const PLACE_ORDER_MUTATION =
  "mutation PlaceStoreOrder($expectedPaise: Int, $paymentMethod: PaymentMethod) { placeStoreOrder(expectedPaise: $expectedPaise, paymentMethod: $paymentMethod) { id } }";

export async function requireStaffPage(path: string): Promise<CurrentUser> {
  const user = await requireSignIn(path);
  if (user.role !== "STORE_STAFF") notFound();
  return user;
}

// cache(): the bar under the header and the page share one API call per request.
export const getWalkIns = cache(async (): Promise<WalkIn[]> => {
  return (await postGraphql<{ walkIns: WalkIn[] }>("walk-ins", WALK_INS_QUERY)).walkIns;
});

// The customer this till is serving. null: nobody, or that walk-in has ended.
async function getServedWalkIn(): Promise<WalkIn | null> {
  const id = await getWalkInId();
  if (!id) return null;
  return (await getWalkIns()).find((walkIn) => walkIn.id === id) ?? null;
}

// For the bar under the header: the customer being served, and the others. Nobody when the API is down.
export async function findWalkIns(): Promise<{ served: WalkIn | null; others: WalkIn[] }> {
  try {
    const user = await findCurrentUser();
    if (user?.role !== "STORE_STAFF") return { served: null, others: [] };
    const [served, walkIns] = await Promise.all([getServedWalkIn(), getWalkIns()]);
    return { served, others: walkIns.filter(({ id }) => id !== served?.id) };
  } catch (error) {
    console.error(error);
    return { served: null, others: [] };
  }
}

// For the cart and checkout pages. null for a shopper, who has their own cart. Staff who aren't serving anyone first
// choose a customer, and then come back to `path`.
export async function requireWalkInIfStaff(
  user: CurrentUser,
  path: string,
): Promise<WalkIn | null> {
  if (user.role !== "STORE_STAFF") return null;
  const walkIn = await getServedWalkIn();
  if (!walkIn) redirect(getWalkInsHref(path));
  return walkIn;
}

// Returns the new walk-in's id.
export async function openWalkIn(input: Pick<WalkIn, "name" | "phone">): Promise<string> {
  const data = await postGraphql<{ openWalkIn: { id: string } }>("open walk-in", OPEN_MUTATION, {
    input,
  });
  return data.openWalkIn.id;
}

export async function closeWalkIn(id: string): Promise<void> {
  await postGraphql("close walk-in", CLOSE_MUTATION, { id });
}

// Orders the cart of the customer being served. Returns the new order's id. expectedPaise: the total staff saw.
export async function placeStoreOrder(payment: {
  expectedPaise: number;
  paymentMethod: string;
}): Promise<string> {
  const data = await postGraphql<{ placeStoreOrder: { id: string } }>(
    "place store order",
    PLACE_ORDER_MUTATION,
    payment,
  );
  return data.placeStoreOrder.id;
}
