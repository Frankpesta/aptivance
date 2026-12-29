import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cx } from "@/lib/cx";

const CONTROL = cx(
  "block w-full rounded-control border-[1.5px] bg-white px-3.5 py-[13px] text-[16px] text-ink placeholder:text-ink-muted",
  "disabled:cursor-not-allowed disabled:bg-disabled disabled:text-ink-soft",
);

type FieldText = {
  label: string;
  hint?: string;
  /** Replaces the hint. Say how to fix it. */
  error?: string;
  className?: string;
};

type ControlProps = {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
  className: string;
};

/** The label, hint and error around any control. TextField, TextArea and Select use it. */
function Field({
  label,
  hint,
  error,
  className,
  children,
}: FieldText & { children: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  const noteId = `${id}-note`;
  return (
    <div className={cx("flex flex-col gap-[7px]", className)}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children({
        id,
        "aria-describedby": note ? noteId : undefined,
        "aria-invalid": error ? true : undefined,
        className: cx(CONTROL, error ? "border-bad-link" : "border-field"),
      })}
      {note && (
        <p
          id={noteId}
          className={cx("text-[15px]", error ? "font-medium text-bad" : "text-ink-soft")}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  className,
  ...input
}: FieldText & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => <input type="text" {...input} {...control} />}
    </Field>
  );
}

export function TextArea({
  label,
  hint,
  error,
  className,
  rows = 4,
  ...input
}: FieldText & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => <textarea rows={rows} {...input} {...control} />}
    </Field>
  );
}

export function Select({
  label,
  hint,
  error,
  className,
  children,
  ...input
}: FieldText & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <select {...input} {...control}>
          {children}
        </select>
      )}
    </Field>
  );
}
