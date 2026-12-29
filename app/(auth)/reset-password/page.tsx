import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/auth/NewPasswordForm";
import { readLinkToken } from "@/lib/link-token";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  return <NewPasswordForm kind="reset" token={readLinkToken((await searchParams).token)} />;
}
