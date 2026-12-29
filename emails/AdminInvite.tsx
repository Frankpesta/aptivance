import { Action, EmailLayout, Lead, Line, PREVIEW, type EmailBase } from "./EmailLayout";

export type AdminInviteProps = EmailBase & { name: string; link: string };

export default function AdminInvite({ name, link, ...base }: AdminInviteProps) {
  return (
    <EmailLayout
      {...base}
      preview="Choose a password to open the admin area."
      reason="You received this because Aptivance invited you to help run the platform."
    >
      <Lead>{name}, you are invited to manage Aptivance.</Lead>
      <Line>
        You will be able to edit courses, grade work and see students. Choose a password to begin.
        The link works once, for 72 hours.
      </Line>
      <Action href={link}>Accept the invitation</Action>
      <Line>If you were not expecting this, ignore this email.</Line>
    </EmailLayout>
  );
}

AdminInvite.PreviewProps = {
  ...PREVIEW,
  name: "Amaka",
  link: "http://localhost:3000/accept-invite?token=sample",
} satisfies AdminInviteProps;
