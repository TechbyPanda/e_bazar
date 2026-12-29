import type { Metadata } from "next";
import { ROUTES } from "@/constants/routes";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import { requireSignIn } from "@/features/auth/auth.service";
import { Profile } from "@/features/auth/components/Profile/Profile";

export const metadata: Metadata = { title: AUTH_LABELS.profile };

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const user = await requireSignIn(ROUTES.profile);
  const { changed } = await searchParams;
  return <Profile user={user} isPasswordChanged={changed === "password"} />;
}
