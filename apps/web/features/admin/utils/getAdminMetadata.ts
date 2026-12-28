import type { Metadata } from "next";
import { findCurrentUser } from "@/features/auth/auth.service";

/** An admin page's tab title, only for an admin: on a customer's "not found" page it would give the page away. */
export async function getAdminMetadata(title: string): Promise<Metadata> {
  const user = await findCurrentUser();
  return user?.role === "ADMIN" ? { title: `${title} (admin)` } : {};
}
