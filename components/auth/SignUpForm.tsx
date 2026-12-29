"use client";
import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { emailProblem, nameProblem, PASSWORD_MIN, passwordProblem } from "@/convex/lib/accounts";
import { fullPageLoad } from "@/lib/full-page-load";
import { landingPath, withNext } from "@/lib/next-path";
import { AuthForm, AuthNotice, SwitchLink } from "./AuthForm";
import { useAuthCall } from "./request";

export function SignUpForm({ next }: { next: string | null }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checked, setChecked] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);
  const { busy, problem, send } = useAuthCall();

  const errors = {
    name: nameProblem(name),
    email: emailProblem(email),
    password: passwordProblem(password, email),
  };

  async function submit() {
    setChecked(true);
    if (errors.name || errors.email || errors.password) return;
    const reply = await send("sign-up", { name, email, password });
    if (reply?.status === "signed_in") fullPageLoad(landingPath("student", next));
    if (reply?.status === "check_email") setCheckEmail(true);
  }

  const signInLink = (
    <SwitchLink href={withNext("/sign-in", next)}>I already have an account</SwitchLink>
  );

  if (checkEmail) {
    return (
      <AuthNotice title="Check your email" footer={signInLink}>
        We have sent a message to {email.trim()} that explains what to do next.
      </AuthNotice>
    );
  }

  return (
    <AuthForm
      title="Create your account"
      action="Create account"
      busyText="Creating account"
      busy={busy}
      problem={problem}
      onSubmit={submit}
      footer={signInLink}
    >
      <TextField
        label="Full name"
        name="name"
        autoComplete="name"
        hint="Spell it the way you want it on your certificate."
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={(checked && errors.name) || undefined}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={(checked && errors.email) || undefined}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN} characters. A few words together works well.`}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={(checked && errors.password) || undefined}
      />
    </AuthForm>
  );
}
