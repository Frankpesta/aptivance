import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/auth/NewPasswordForm";
import { readLinkToken } from "@/lib/link-token";

export const metadata: Metadata = { title: "Join the team" };

export default async function Page({ searchParams }: PageProps<"/accept-invite">) {
  return <NewPasswordForm kind="accept-invite" token={readLinkToken((await searchParams).token)} />;
}
