"use client";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState, type SubmitEvent } from "react";
import { PageTitle, SectionTitle } from "@/components/app/PageTitle";
import { useViewer } from "@/components/app/viewer";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { DataTable } from "@/components/ui/DataTable";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/Field";
import { ErrorState, LoadingState, Skeleton } from "@/components/ui/states";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/convex/_generated/api";
import { emailProblem, nameProblem } from "@/convex/lib/accounts";
import { errorMessage } from "@/lib/error-message";

type Member = FunctionReturnType<typeof api.admin.team.list>[number];

export function TeamPage() {
  const viewer = useViewer();
  return (
    <>
      <PageTitle>Team</PageTitle>
      {viewer.isOwner ? (
        <>
          <Members />
          <div className="grid gap-12 min-[1100px]:grid-cols-2">
            <Invite />
            <Settings />
          </div>
        </>
      ) : (
        <ErrorState>Only the owner can change the team.</ErrorState>
      )}
    </>
  );
}

function Status({ member, now }: { member: Member; now: number }) {
  if (member.joined) {
    return <Chip tone="good">{member.isOwner ? "Owner" : "Admin"}</Chip>;
  }
  // Null for a moment, while the first email is being written
  const expired = member.inviteExpiresAt !== null && member.inviteExpiresAt <= now;
  return expired ? (
    <Chip tone="problem">Invitation expired</Chip>
  ) : (
    <Chip tone="waiting">Invited</Chip>
  );
}

function Members() {
  const members = useQuery(api.admin.team.list);
  const invite = useMutation(api.admin.team.invite);
  const remove = useMutation(api.admin.team.remove);
  const toast = useToast();
  const [now] = useState(() => Date.now());
  const [leaving, setLeaving] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);

  async function resend({ name, email }: Member) {
    try {
      await invite({ name, email });
      toast(`Invitation sent to ${email}`);
    } catch (error) {
      toast(errorMessage(error));
    }
  }

  async function confirmRemove() {
    if (!leaving) return;
    setBusy(true);
    try {
      await remove({ userId: leaving.userId });
      toast(`${leaving.name} removed`);
    } catch (error) {
      toast(errorMessage(error));
    }
    setBusy(false);
    setLeaving(null);
  }

  if (!members) {
    return (
      <LoadingState label="Loading the team">
        <Skeleton className="h-[180px]" />
      </LoadingState>
    );
  }

  return (
    <>
      <DataTable
        caption="People who can open the admin area"
        rows={members}
        rowKey={(member) => member.userId}
        columns={[
          {
            key: "name",
            header: "Name",
            width: "24%",
            cell: (m) => (m.isYou ? `${m.name} (you)` : m.name),
          },
          { key: "email", header: "Email", width: "34%", cell: (m) => m.email },
          {
            key: "status",
            header: "Status",
            width: "18%",
            cell: (m) => <Status member={m} now={now} />,
          },
          {
            key: "actions",
            header: "Change",
            width: "24%",
            cell: (m) =>
              m.isYou ? null : (
                <div className="-my-2 flex flex-wrap gap-2">
                  {!m.joined && (
                    <Button
                      variant="outline"
                      size="small"
                      aria-label={`Send again to ${m.name}`}
                      onClick={() => resend(m)}
                    >
                      Send again
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="small"
                    aria-label={`Remove ${m.name}`}
                    onClick={() => setLeaving(m)}
                  >
                    Remove
                  </Button>
                </div>
              ),
          },
        ]}
      />
      <ConfirmDialog
        open={leaving !== null}
        onCancel={() => setLeaving(null)}
        onConfirm={confirmRemove}
        busy={busy}
        danger
        title={`Remove ${leaving?.name ?? ""}?`}
        effect={
          leaving?.joined
            ? "They lose access to the admin area at once. Their past work stays."
            : "Their invitation stops working at once."
        }
        confirmText="Remove"
      />
    </>
  );
}

function Invite() {
  const invite = useMutation(api.admin.team.invite);
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const errors = { name: nameProblem(name), email: emailProblem(email) };

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    setProblem(null);
    if (errors.name || errors.email) return;
    setBusy(true);
    try {
      await invite({ name, email });
      toast(`Invitation sent to ${email.trim()}`);
      setName("");
      setEmail("");
      setChecked(false);
    } catch (error) {
      setProblem(errorMessage(error));
    }
    setBusy(false);
  }

  return (
    <form noValidate onSubmit={send} className="flex max-w-[520px] flex-col gap-[22px]">
      <SectionTitle>Invite someone</SectionTitle>
      <p>They can edit courses, grade work and see students. Only you can change the team.</p>
      <TextField
        label="Full name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={(checked && errors.name) || undefined}
      />
      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={(checked && errors.email) || undefined}
      />
      {problem && (
        <p role="alert" className="bg-bad-bg px-4 py-3 font-medium text-bad">
          {problem}
        </p>
      )}
      <Button type="submit" busy={busy} busyText="Sending" className="self-start">
        Send invitation
      </Button>
    </form>
  );
}

function Settings() {
  const settings = useQuery(api.admin.settings.get);
  if (!settings) {
    return (
      <LoadingState label="Loading settings">
        <Skeleton className="h-[260px]" />
      </LoadingState>
    );
  }
  return <SettingsForm saved={settings} />;
}

function SettingsForm({ saved }: { saved: FunctionReturnType<typeof api.admin.settings.get> }) {
  const update = useMutation(api.admin.settings.update);
  const toast = useToast();
  const [supportEmail, setSupportEmail] = useState(saved.supportEmail);
  const [usdEnabled, setUsdEnabled] = useState(saved.usdEnabled);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const error = emailProblem(supportEmail);

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    if (error) return;
    setBusy(true);
    try {
      await update({ supportEmail, usdEnabled });
      toast("Settings saved");
    } catch (problem) {
      toast(errorMessage(problem));
    }
    setBusy(false);
  }

  return (
    <form noValidate onSubmit={save} className="flex max-w-[520px] flex-col gap-[22px]">
      <SectionTitle>Settings</SectionTitle>
      <TextField
        label="Support email"
        type="email"
        hint="Shown at the end of every email we send."
        value={supportEmail}
        onChange={(event) => setSupportEmail(event.target.value)}
        error={(checked && error) || undefined}
      />
      <div>
        <Switch
          label="Show prices in US dollars"
          onText="US dollar prices shown"
          offText="US dollar prices hidden"
          checked={usdEnabled}
          onChange={setUsdEnabled}
        />
        <p className="text-[15px] text-ink-soft">
          Turn this on only after Paystack approves international payments.
        </p>
      </div>
      <Button type="submit" busy={busy} className="self-start">
        Save settings
      </Button>
    </form>
  );
}
