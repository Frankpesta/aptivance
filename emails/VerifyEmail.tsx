import { Action, EmailLayout, Lead, Line, PREVIEW, type EmailBase } from "./EmailLayout";

export type VerifyEmailProps = EmailBase & { name: string; link: string };

export default function VerifyEmail({ name, link, ...base }: VerifyEmailProps) {
  return (
    <EmailLayout
      {...base}
      preview="One press and your account is confirmed."
      reason="You received this because someone used this address to join Aptivance."
    >
      <Lead>{name}, confirm this is your email.</Lead>
      <Line>We send your receipts, grades and certificates here. The link works for 24 hours.</Line>
      <Action href={link}>Confirm my email</Action>
      <Line>If you did not create an account, ignore this email.</Line>
    </EmailLayout>
  );
}

VerifyEmail.PreviewProps = {
  ...PREVIEW,
  name: "Tunde",
  link: "http://localhost:3000/verify-email?token=sample",
} satisfies VerifyEmailProps;
