import { Action, EmailLayout, Lead, Line, PREVIEW, type EmailBase } from "./EmailLayout";

export type ResetPasswordProps = EmailBase & { name: string; link: string };

export default function ResetPassword({ name, link, ...base }: ResetPasswordProps) {
  return (
    <EmailLayout
      {...base}
      preview="The link works once, for 30 minutes."
      reason="You received this because someone asked to reset the password for this address."
    >
      <Lead>{name}, choose a new password.</Lead>
      <Line>The link works once, for 30 minutes. Your old password works until you change it.</Line>
      <Action href={link}>Choose a new password</Action>
      <Line>If you did not ask for this, ignore this email. Your password stays the same.</Line>
    </EmailLayout>
  );
}

ResetPassword.PreviewProps = {
  ...PREVIEW,
  name: "Tunde",
  link: "http://localhost:3000/reset-password?token=sample",
} satisfies ResetPasswordProps;
