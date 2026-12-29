"use client";
import { useAction, useMutation } from "convex/react";
import { useState, type ReactNode, type SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Select, TextField } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/convex/_generated/api";
import { nameProblem, PASSWORD_MIN, passwordProblem, phoneProblem } from "@/convex/lib/accounts";
import { countryOptions } from "@/lib/countries";
import { errorMessage } from "@/lib/error-message";
import { PageTitle, SectionTitle } from "./PageTitle";
import { useViewer } from "./viewer";

export function AccountPage() {
  return (
    <>
      <PageTitle>Account</PageTitle>
      <div className="grid gap-12 min-[1100px]:grid-cols-2">
        <Details />
        <div className="flex flex-col gap-12">
          <Password />
          <Devices />
        </div>
      </div>
    </>
  );
}

function FormProblem({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="bg-bad-bg px-4 py-3 font-medium text-bad">
      {children}
    </p>
  );
}

function Details() {
  const viewer = useViewer();
  const update = useMutation(api.auth.account.updateProfile);
  const toast = useToast();
  const [name, setName] = useState(viewer.name);
  const [phone, setPhone] = useState(viewer.phone ?? "");
  const [country, setCountry] = useState(viewer.country ?? "");
  const [countries] = useState(countryOptions);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const errors = {
    name: nameProblem(name),
    phone: phone.trim() === "" ? null : phoneProblem(phone.trim()),
  };

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    setProblem(null);
    if (errors.name || errors.phone) return;
    setBusy(true);
    try {
      await update({ name, phone, country });
      toast("Details saved");
    } catch (error) {
      setProblem(errorMessage(error));
    }
    setBusy(false);
  }

  return (
    <form noValidate onSubmit={save} className="flex max-w-[520px] flex-col gap-[22px]">
      <SectionTitle>Your details</SectionTitle>
      <TextField
        label="Full name"
        autoComplete="name"
        hint={
          viewer.role === "student"
            ? "Printed on your certificates. Ones you already have do not change."
            : undefined
        }
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={(checked && errors.name) || undefined}
      />
      <div>
        <p className="font-semibold">Email</p>
        <p className="mt-1 break-words">{viewer.email}</p>
        <p className="text-[15px] text-ink-soft">
          {viewer.emailConfirmed ? "Confirmed" : "Not confirmed yet"}
        </p>
      </div>
      <TextField
        label="Phone (optional)"
        type="tel"
        autoComplete="tel"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        error={(checked && errors.phone) || undefined}
      />
      <Select
        label="Country (optional)"
        autoComplete="country"
        value={country}
        onChange={(event) => setCountry(event.target.value)}
      >
        <option value="">Not given</option>
        {countries.map(({ code, name: label }) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </Select>
      <FormProblem>{problem}</FormProblem>
      <Button type="submit" busy={busy} className="self-start">
        Save details
      </Button>
    </form>
  );
}

function Password() {
  const viewer = useViewer();
  const change = useAction(api.auth.node.changePassword);
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const errors = {
    current: current === "" ? "Enter your current password." : null,
    next: passwordProblem(next, viewer.email),
  };

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    setProblem(null);
    if (errors.current || errors.next) return;
    setBusy(true);
    try {
      await change({ currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      setChecked(false);
      toast("Password changed");
    } catch (error) {
      setProblem(errorMessage(error));
    }
    setBusy(false);
  }

  return (
    <form noValidate onSubmit={save} className="flex max-w-[520px] flex-col gap-[22px]">
      <SectionTitle>Password</SectionTitle>
      {/* Lets a password manager save the new password against the right account */}
      <input type="text" autoComplete="username" value={viewer.email} readOnly hidden />
      <TextField
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        error={(checked && errors.current) || undefined}
      />
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN} characters. Your other devices will be signed out.`}
        value={next}
        onChange={(event) => setNext(event.target.value)}
        error={(checked && errors.next) || undefined}
      />
      <FormProblem>{problem}</FormProblem>
      <Button type="submit" busy={busy} className="self-start">
        Change password
      </Button>
    </form>
  );
}

function Devices() {
  const signOutOthers = useMutation(api.auth.account.signOutOthers);
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function end() {
    setBusy(true);
    try {
      await signOutOthers();
      toast("Other devices signed out");
    } catch (error) {
      toast(errorMessage(error));
    }
    setBusy(false);
  }

  return (
    <section className="flex max-w-[520px] flex-col items-start gap-4">
      <SectionTitle>Other devices</SectionTitle>
      <p>
        Left yourself signed in somewhere? This ends every session except this one, within 10
        minutes.
      </p>
      <Button variant="outline" busy={busy} busyText="Signing out" onClick={end}>
        Sign out of other devices
      </Button>
    </section>
  );
}
