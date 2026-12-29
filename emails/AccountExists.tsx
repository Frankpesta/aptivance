import { Action, EmailLayout, Lead, Line, PREVIEW, type EmailBase } from "./EmailLayout";

export type AccountExistsProps = EmailBase & { name: string };

export default function AccountExists({ name, ...base }: AccountExistsProps) {
  return (
    <EmailLayout
      {...base}
      preview="Sign in with this email instead."
      reason="You received this because someone tried to join Aptivance with this address."
    >
      <Lead>{name}, you already have an account.</Lead>
      <Line>
        Someone tried to create an Aptivance account with this email. If it was you, sign in
        instead. If you do not remember your password, you can reset it there.
      </Line>
      <Action href={`${base.siteUrl}/sign-in`}>Sign in</Action>
      <Line>If it was not you, there is nothing to do. Your account has not changed.</Line>
    </EmailLayout>
  );
}

AccountExists.PreviewProps = { ...PREVIEW, name: "Tunde" } satisfies AccountExistsProps;
