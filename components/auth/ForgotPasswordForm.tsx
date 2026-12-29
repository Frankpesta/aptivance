"use client";
import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { emailProblem } from "@/convex/lib/accounts";
import { AuthForm, AuthNotice, SwitchLink } from "./AuthForm";
import { useAuthCall } from "./request";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState(false);
  const [sent, setSent] = useState(false);
  const { busy, problem, send } = useAuthCall();
  const error = emailProblem(email);

  async function submit() {
    setChecked(true);
    if (error) return;
    if (await send("forgot", { email })) setSent(true);
  }

  const back = <SwitchLink href="/sign-in">Back to sign in</SwitchLink>;

  if (sent) {
    return (
      <AuthNotice title="Check your email" footer={back}>
        If {email.trim()} has an account, a link to choose a new password is on its way. It works
        for 30 minutes.
      </AuthNotice>
    );
  }

  return (
    <AuthForm
      title="Choose a new password"
      intro="Enter the email you signed up with and we will send you a link."
      action="Send the link"
      busyText="Sending"
      busy={busy}
      problem={problem}
      onSubmit={submit}
      footer={back}
    >
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={(checked && error) || undefined}
      />
    </AuthForm>
  );
}
