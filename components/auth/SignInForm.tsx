"use client";
import Link from "next/link";
import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { emailProblem } from "@/convex/lib/accounts";
import { fullPageLoad } from "@/lib/full-page-load";
import { landingPath, withNext } from "@/lib/next-path";
import { AuthForm, SwitchLink } from "./AuthForm";
import { useAuthCall } from "./request";

export function SignInForm({ next }: { next: string | null }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checked, setChecked] = useState(false);
  const { busy, problem, send } = useAuthCall();

  const errors = {
    email: emailProblem(email),
    password: password === "" ? "Enter your password." : null,
  };

  async function submit() {
    setChecked(true);
    if (errors.email || errors.password) return;
    const reply = await send("sign-in", { email, password });

    if (reply) fullPageLoad(landingPath(reply.role ?? "student", next));
  }

  return (
    <AuthForm
      title="Sign in"
      action="Sign in"
      busyText="Signing in"
      busy={busy}
      problem={problem}
      onSubmit={submit}
      aside={
        <Link
          href="/forgot-password"
          className="-my-1 self-start py-2.5 text-kola underline underline-offset-4 hover:text-berry"
        >
          Forgot your password?
        </Link>
      }
      footer={
        <SwitchLink href={withNext("/sign-up", next)}>I am new here. Create an account</SwitchLink>
      }
    >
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
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={(checked && errors.password) || undefined}
      />
    </AuthForm>
  );
}
