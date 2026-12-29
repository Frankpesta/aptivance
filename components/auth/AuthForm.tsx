import Link from "next/link";
import type { ReactNode, SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";

type AuthFormProps = {
  title: string;
  intro?: ReactNode;
  problem: string | null;
  busy: boolean;
  action: string;
  busyText: string;
  onSubmit: () => void;
  children: ReactNode;
  /** Sits between the fields and the button */
  aside?: ReactNode;
  footer?: ReactNode;
};

export function AuthForm({
  title,
  intro,
  problem,
  busy,
  action,
  busyText,
  onSubmit,
  children,
  aside,
  footer,
}: AuthFormProps) {
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }
  return (
    // "post" keeps a password out of the address if the form is sent before the page has loaded
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-[22px]">
      <h1 className="text-app-title font-bold">{title}</h1>
      {intro && <p className="text-ink-soft">{intro}</p>}
      {children}
      {aside}
      {problem && (
        <p role="alert" className="bg-bad-bg px-4 py-3 font-medium text-bad">
          {problem}
        </p>
      )}
      <Button type="submit" size="form" busy={busy} busyText={busyText}>
        {action}
      </Button>
      {footer}
    </form>
  );
}

/** What a form turns into once it has done its job. */
export function AuthNotice({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div role="status" className="flex flex-col gap-[22px]">
      <h1 className="text-app-title font-bold">{title}</h1>
      <p className="text-[18px] text-ink-soft">{children}</p>
      {footer}
    </div>
  );
}

export function SwitchLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="self-center p-3 text-center font-semibold text-kola underline underline-offset-4 hover:text-berry"
    >
      {children}
    </Link>
  );
}
