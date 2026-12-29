"use client";
import { useMutation } from "convex/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api } from "@/convex/_generated/api";
import { errorMessage } from "@/lib/error-message";
import { useViewer } from "./viewer";

export function ConfirmEmailBanner() {
  const { email, emailBounced } = useViewer();
  const resend = useMutation(api.auth.account.resendVerification);
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [problem, setProblem] = useState<string | null>(null);

  async function send() {
    setState("sending");
    setProblem(null);
    try {
      await resend();
      setState("sent");
    } catch (error) {
      setProblem(errorMessage(error));
      setState("ready");
    }
  }

  return (
    <section
      aria-label="Confirm your email"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-wait-bg px-5 py-4 text-wait"
    >
      <p role="status" className="max-w-[60ch] min-w-0 break-words">
        {problem ??
          (emailBounced
            ? `Our emails to ${email} are not arriving. Write to us so we can correct it.`
            : state === "sent"
              ? `We sent a new link to ${email}. It works for 24 hours.`
              : `Confirm your email. We sent a link to ${email}.`)}
      </p>
      {!emailBounced && state !== "sent" && (
        <Button
          variant="outline"
          size="small"
          busy={state === "sending"}
          busyText="Sending"
          onClick={send}
        >
          Send the link again
        </Button>
      )}
    </section>
  );
}
