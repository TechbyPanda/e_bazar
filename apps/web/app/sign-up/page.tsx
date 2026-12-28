import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/auth.service";
import { SignUpForm } from "@/features/auth/components/SignUpForm/SignUpForm";
import { getSafePath } from "@/features/auth/utils/getSafePath";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const next = getSafePath((await searchParams).next);
  if (await getCurrentUser()) redirect(next);

  return (
    <main>
      <SignUpForm next={next} />
    </main>
  );
}
