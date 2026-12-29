"use client";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { AuthForm, AuthNotice, SwitchLink } from "./AuthForm";
import { useAuthCall } from "./request";

/** Waits for a press. Some email apps open every link by themselves, and that must not count. */
export function ConfirmEmailForm({ token }: { token: string | null }) {
  const [done, setDone] = useState(false);
  const { busy, problem, send } = useAuthCall();

  if (!token) {
    return (
      <AuthNotice
        title="Open the link again"
        footer={<SwitchLink href="/sign-in">Sign in</SwitchLink>}
      >
        This link is not complete. Open it from the email again, or sign in and ask for a new one.
      </AuthNotice>
    );
  }
  if (done) {
    return (
      <AuthNotice
        title="Your email is confirmed"
        footer={
          <ButtonLink href="/learn" size="form">
            Go to your courses
          </ButtonLink>
        }
      >
        Receipts, grades and certificates will come to this address.
      </AuthNotice>
    );
  }
  return (
    <AuthForm
      title="Confirm your email"
      intro="One press and you are done."
      action="Confirm my email"
      busyText="Confirming"
      busy={busy}
      problem={problem}
      onSubmit={async () => {
        if (await send("verify-email", { token })) setDone(true);
      }}
    >
      {null}
    </AuthForm>
  );
}
