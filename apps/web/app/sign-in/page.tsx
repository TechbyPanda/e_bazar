import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/auth.service";
import { SignInForm } from "@/features/auth/components/SignInForm/SignInForm";
import { getSafePath } from "@/features/auth/utils/getSafePath";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const next = getSafePath((await searchParams).next);
  if (await getCurrentUser()) redirect(next);

  return (
    <main>
      <SignInForm next={next} />
    </main>
  );
}
