import type { Metadata } from "next";
import { ConfirmEmailForm } from "@/components/auth/ConfirmEmailForm";
import { readLinkToken } from "@/lib/link-token";

export const metadata: Metadata = { title: "Confirm your email" };

export default async function Page({ searchParams }: PageProps<"/verify-email">) {
  return <ConfirmEmailForm token={readLinkToken((await searchParams).token)} />;
}
