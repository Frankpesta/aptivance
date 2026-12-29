"use client";
import { useState, type ReactNode } from "react";
import { CertificateSheet } from "@/components/brand/CertificateSheet";
import { CourseCover } from "@/components/brand/CourseCover";
import { Frieze } from "@/components/brand/Frieze";
import { Logo } from "@/components/brand/Logo";
import { ModuleColumns, type ModuleColumn } from "@/components/brand/ModuleColumns";
import { PortraitPicker, type PickerPerson } from "@/components/brand/PortraitPicker";
import { PORTRAIT_KEYS } from "@/components/brand/portraits";
import { ScoreColumn } from "@/components/brand/ScoreColumn";
import { WorkSample } from "@/components/brand/WorkSample";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { DataTable } from "@/components/ui/DataTable";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Select, TextArea, TextField } from "@/components/ui/Field";
import { EmptyState, ErrorState, LoadingState, Skeleton } from "@/components/ui/states";
import { Switch } from "@/components/ui/Switch";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { formatMoney } from "@/lib/format";

const PEOPLE: PickerPerson[] = [
  { course: "lead", label: "The one who brings in the clients" },
  { course: "ea", label: "The one who keeps it all running" },
  { course: "crm", label: "The one who never drops a deal" },
  { course: "pm", label: "The one who runs the project" },
  { course: "cust", label: "The one who keeps customers" },
  { course: "prompt", label: "The one who gets real work out of AI" },
];

const DESIGNED: ModuleColumn[] = [
  { id: "1", name: "Scope", state: "passed", score: 82, passMark: 70, note: "Passed first time" },
  { id: "2", name: "Plans", state: "passed", score: 76, passMark: 70, note: "Passed first time" },
  { id: "3", name: "Costs", state: "passed", score: 94, passMark: 70, note: "Assignment, passed" },
  {
    id: "4",
    name: "Risk",
    state: "passed",
    score: 79,
    passMark: 70,
    note: "Passed on the second try, first score 62",
  },
  { id: "5", name: "Teams", state: "in_progress", passMark: 70, note: "2 of 4 lessons done" },
  { id: "6", name: "Reports", state: "locked", passMark: 70, note: "Opens when you pass Teams" },
  { id: "7", name: "Closing", state: "locked", passMark: 70, note: "Opens when you pass Reports" },
  { id: "8", name: "Final", state: "locked", passMark: 70, note: "Opens when you pass Closing" },
];

const STEPPED: ModuleColumn[] = DESIGNED.map((m, i) => ({
  ...m,
  passMark: [70, 60, 80, 70, 70, 80, 70, 85][i] ?? 70,
  ...(i === 4 && {
    state: "retry" as const,
    score: 58,
    note: "Not there yet. Your last score was 58",
  }),
}));

const LONG: ModuleColumn[] = Array.from({ length: 15 }, (_, i) => ({
  id: `m${i}`,
  name: `Module ${i + 1}`,
  passMark: 70,
  ...(i < 9
    ? { state: "passed" as const, score: 72 + ((i * 7) % 28), note: "Passed first time" }
    : i === 9
      ? { state: "awaiting_grade" as const, note: "With your tutor" }
      : { state: "locked" as const, note: `Opens when you pass Module ${i}` }),
}));

type PaymentRow = {
  id: string;
  student: string;
  course: string;
  amount: number;
  status: ReactNode;
};
const PAYMENTS: PaymentRow[] = [
  {
    id: "a",
    student: "Ngozi Eze",
    course: "Customer Relationship",
    amount: 4500000,
    status: <Chip tone="good">Paid</Chip>,
  },
  {
    id: "b",
    student: "Daniel Mensah",
    course: "CRM Management",
    amount: 9500000,
    status: <Chip tone="waiting">Being checked</Chip>,
  },
  {
    id: "c",
    student: "Halima Yusuf",
    course: "Lead Generation",
    amount: 4500050,
    status: <Chip tone="problem">Did not go through</Chip>,
  },
];

export function Gallery() {
  return (
    <ToastProvider>
      <main id="content" className="flex flex-col">
        <header className="flex flex-col gap-4 gutter py-10">
          <Logo />
          <h1 className="text-title font-bold text-kola">Components</h1>
          <p className="text-[19px] text-ink-soft">Development only. All names here are samples.</p>
        </header>
        <TypeSection />
        <ButtonSection />
        <FieldSection />
        <SwitchSection />
        <Section title="Chips">
          <div className="flex flex-wrap gap-3">
            <Chip tone="good">Published</Chip>
            <Chip tone="waiting">Needs a grade</Chip>
            <Chip tone="problem">Did not go through</Chip>
            <Chip tone="neutral">Draft</Chip>
          </div>
        </Section>
        <Section title="Table">
          <DataTable
            caption="Latest payments"
            rows={PAYMENTS}
            rowKey={(row) => row.id}
            columns={[
              { key: "student", header: "Student", cell: (r) => r.student },
              { key: "course", header: "Course", cell: (r) => r.course },
              {
                key: "amount",
                header: "Amount",
                numeric: true,
                cell: (r) => formatMoney(r.amount, "NGN"),
              },
              { key: "status", header: "Status", cell: (r) => r.status },
            ]}
          />
        </Section>
        <OverlaySection />
        <StateSection />
        <Section title="Module columns, one pass mark">
          <KolaPanel>
            <ModuleColumns label="Your eight modules" modules={DESIGNED} currentId="5" />
          </KolaPanel>
        </Section>
        <Section title="Module columns, different pass marks">
          <KolaPanel>
            <ModuleColumns label="Your eight modules" modules={STEPPED} currentId="5" />
          </KolaPanel>
        </Section>
        <Section title="Module columns, more than twelve">
          <KolaPanel>
            <ModuleColumns label="Your fifteen modules" modules={LONG} currentId="m9" />
          </KolaPanel>
        </Section>
        <Section title="Score columns">
          <div className="grid gap-6 md:grid-cols-2">
            <ScorePanel score={86} text="Passes. Next module opens" />
            <ScorePanel score={50} text="Not there yet" />
          </div>
        </Section>
        <PickerSection />
        <Section title="Work samples">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-3 lg:grid-cols-6">
            {PORTRAIT_KEYS.map((course) => (
              <WorkSample key={course} course={course} />
            ))}
          </div>
        </Section>
        <Section title="Course covers">
          <div className="flex flex-wrap gap-5">
            <CourseCover portrait="crm" className="aspect-[1.25] w-40" />
            <CourseCover portrait="cust" className="aspect-[1.25] w-40" />
            <CourseCover className="aspect-[1.25] w-40" />
          </div>
        </Section>
        <Section title="Certificate">
          <div className="grid gap-12 bg-marigold p-[clamp(22px,3vw,44px)] pb-14 md:grid-cols-2">
            <CertificateSheet
              studentName="Tunde Bakare"
              courseTitle="Customer Relationship"
              issuedOn="4 December 2026"
              code="APT-3H8R-54WD"
            />
            <CertificateSheet
              studentName="Oluwaseun Adebayo-Ogunlesi Chukwuemeka"
              courseTitle="Executive Assistance"
              issuedOn="14 December 2026"
              code="APT-7KQM-29XB"
            />
          </div>
        </Section>
        <Frieze />
      </main>
    </ToastProvider>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-line gutter py-10">
      <h2 className="text-[22px] leading-[1.2] font-bold">{title}</h2>
      {children}
    </section>
  );
}

function KolaPanel({ children }: { children: ReactNode }) {
  return (
    <div
      data-ground="kola"
      className="overflow-hidden bg-kola p-[clamp(22px,2.6vw,38px)] text-white"
    >
      {children}
    </div>
  );
}

function TypeSection() {
  return (
    <Section title="Type">
      <p className="text-display font-bold text-kola">Be the one who runs it</p>
      <p className="text-title font-bold">Pay once. Keep the skill.</p>
      <p className="text-heading font-bold">Same Monday. Different you.</p>
      <p className="text-app-title font-bold">Grades and certificates</p>
      <p className="max-w-[68ch] text-[19px] text-ink-soft">
        Lead text at 19 pixels. Prices must use the brand typeface throughout.
      </p>
      <p data-testid="naira" className="text-heading font-bold">
        {formatMoney(4500000, "NGN")}
      </p>
    </Section>
  );
}

function ButtonSection() {
  return (
    <Section title="Buttons">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Release grade</Button>
        <Button size="large">Choose a course</Button>
        <Button variant="outline" size="small">
          Preview
        </Button>
        <Button variant="danger" size="small">
          End access
        </Button>
        <Button busy>Save plan</Button>
        <Button disabled>Next question</Button>
        <ButtonLink href="/dev/ui" variant="outline" size="small">
          A link
        </ButtonLink>
      </div>
      <div data-ground="kola" className="flex flex-wrap items-center gap-3 bg-kola p-6">
        <Button variant="accent">Continue lesson 3</Button>
        <Button variant="outline-light" size="small">
          Take it again
        </Button>
      </div>
    </Section>
  );
}

function FieldSection() {
  return (
    <Section title="Fields">
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          label="Full name"
          hint="Spell it the way you want it on your certificate."
          autoComplete="off"
        />
        <TextField
          label="Email"
          type="email"
          defaultValue="tunde@"
          error="Add the part after the @, such as gmail.com."
        />
        <Select label="Type" defaultValue="quiz">
          <option value="quiz">Quiz</option>
          <option value="assignment">Assignment</option>
        </Select>
        <TextField label="Price in dollars" disabled placeholder="Not on yet" />
        <TextArea label="Feedback for the student" />
      </div>
    </Section>
  );
}

function SwitchSection() {
  const [on, setOn] = useState(true);
  return (
    <Section title="Switches">
      <div className="flex flex-wrap gap-8">
        <Switch
          checked={on}
          onChange={setOn}
          label="Allow download of Role chart template"
          onText="Students can download"
          offText="View only"
        />
        <Switch
          checked={false}
          onChange={() => {}}
          label="Allow download of Case study"
          onText="Students can download"
          offText="View only"
        />
        <Switch
          checked={false}
          disabled
          onChange={() => {}}
          label="US dollar prices"
          onText="On"
          offText="Not on yet"
        />
      </div>
    </Section>
  );
}

function OverlaySection() {
  const [open, setOpen] = useState<"none" | "plain" | "confirm">("none");
  const toast = useToast();
  const close = () => setOpen("none");
  return (
    <Section title="Dialogs and toast">
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="small" onClick={() => setOpen("plain")}>
          Open a dialog
        </Button>
        <Button variant="outline" size="small" onClick={() => setOpen("confirm")}>
          Unpublish
        </Button>
        <Button variant="outline" size="small" onClick={() => toast("Published")}>
          Show a toast
        </Button>
      </div>
      <Dialog
        open={open === "plain"}
        onClose={close}
        title="Move these courses first"
        footer={<Button onClick={close}>Done</Button>}
      >
        <Select label="Move to">
          <option>Running the work</option>
          <option>Working with AI</option>
        </Select>
      </Dialog>
      <ConfirmDialog
        open={open === "confirm"}
        onCancel={close}
        onConfirm={() => {
          close();
          toast("Unpublished");
        }}
        title="Unpublish CRM Management?"
        effect="It leaves the catalogue. 71 enrolled students keep access."
        confirmText="Unpublish"
        danger
      />
    </Section>
  );
}

function StateSection() {
  return (
    <Section title="Empty, error and loading">
      <div className="grid gap-6 md:grid-cols-3">
        <EmptyState action={<ButtonLink href="/dev/ui">Browse courses</ButtonLink>}>
          You have not enrolled yet. Pick a course and it will appear here.
        </EmptyState>
        <ErrorState
          action={
            <Button variant="danger" size="small">
              Try again
            </Button>
          }
        >
          We could not load your courses. Check your connection, then try again.
        </ErrorState>
        <LoadingState label="Loading your courses">
          <Skeleton className="h-[180px]" />
        </LoadingState>
      </div>
    </Section>
  );
}

function ScorePanel({ score, text }: { score: number; text: string }) {
  return (
    <KolaPanel>
      <div className="flex flex-wrap items-end gap-10">
        <ScoreColumn score={score} passMark={70} />
        <p className="relative flex-1 text-[25px] leading-[1.15] font-bold">{text}</p>
      </div>
    </KolaPanel>
  );
}

function PickerSection() {
  const [chosen, setChosen] = useState(0);
  return (
    <Section title="Portrait picker">
      <p aria-live="polite" className="text-[19px]">
        {PEOPLE[chosen]?.label}
      </p>
      <PortraitPicker people={PEOPLE} chosen={chosen} onChoose={setChosen} />
    </Section>
  );
}
