import { Action, EmailLayout, Lead, Line, PREVIEW, type EmailBase } from "./EmailLayout";

export type PasswordChangedProps = EmailBase & { name: string; when: string };

export default function PasswordChanged({ name, when, ...base }: PasswordChangedProps) {
  return (
    <EmailLayout
      {...base}
      preview="If this was not you, reset it now."
      reason="You received this because the password on your Aptivance account changed."
    >
      <Lead>{name}, your password was changed.</Lead>
      <Line>It changed on {when}, Lagos time. Your other devices have been signed out.</Line>
      <Line>If this was you, there is nothing to do. If not, reset your password now.</Line>
      <Action href={`${base.siteUrl}/forgot-password`}>Reset my password</Action>
    </EmailLayout>
  );
}

PasswordChanged.PreviewProps = {
  ...PREVIEW,
  name: "Tunde",
  when: "14 December 2026 at 12:30",
} satisfies PasswordChangedProps;
