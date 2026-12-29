import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/SignInForm";
import { safeNextPath } from "@/lib/next-path";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: PageProps<"/sign-in">) {
  return <SignInForm next={safeNextPath((await searchParams).next)} />;
}
