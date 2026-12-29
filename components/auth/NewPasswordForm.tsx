"use client";
import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { PASSWORD_MIN, passwordProblem } from "@/convex/lib/accounts";
import { fullPageLoad } from "@/lib/full-page-load";
import { landingPath } from "@/lib/next-path";
import { AuthForm, AuthNotice, SwitchLink } from "./AuthForm";
import { useAuthCall } from "./request";

const COPY = {
  reset: {
    title: "Choose a new password",
    intro: "You will be signed out everywhere else.",
    action: "Save password",
    missing: "This link is not complete. Open it from the email again, or ask for a new one.",
    help: { href: "/forgot-password", text: "Ask for a new link" },
  },
  "accept-invite": {
    title: "Join the Aptivance team",
    intro: "Choose a password to open the admin area.",
    action: "Join the team",
    missing:
      "This link is not complete. Open it from the email again, or ask for a new invitation.",
    help: { href: "/sign-in", text: "I already have a password" },
  },
};

/** For a link from an email: a password reset, or an invitation to the team. */
export function NewPasswordForm({
  kind,
  token,
}: {
  kind: keyof typeof COPY;
  token: string | null;
}) {
  const [password, setPassword] = useState("");
  const [checked, setChecked] = useState(false);
  const { busy, problem, send } = useAuthCall();
  const copy = COPY[kind];
  const help = <SwitchLink href={copy.help.href}>{copy.help.text}</SwitchLink>;
  const error = passwordProblem(password, "");

  if (!token) {
    return (
      <AuthNotice title="Open the link again" footer={help}>
        {copy.missing}
      </AuthNotice>
    );
  }

  async function submit() {
    setChecked(true);
    if (error) return;
    const reply = await send(kind, { token, password });
    if (reply) fullPageLoad(landingPath(reply.role ?? "student", null));
  }

  return (
    <AuthForm
      title={copy.title}
      intro={copy.intro}
      action={copy.action}
      busyText="Saving"
      busy={busy}
      problem={problem}
      onSubmit={submit}
      footer={help}
    >
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN} characters. A few words together works well.`}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={(checked && error) || undefined}
      />
    </AuthForm>
  );
}
