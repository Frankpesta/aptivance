import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { safeNextPath } from "@/lib/next-path";

export const metadata: Metadata = { title: "Create your account" };

export default async function Page({ searchParams }: PageProps<"/sign-up">) {
  return <SignUpForm next={safeNextPath((await searchParams).next)} />;
}
