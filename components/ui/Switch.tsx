import { cx } from "@/lib/cx";

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** What it controls, for screen readers: "Allow download of Role chart template" */
  label: string;
  /** The words beside it, which change with it */
  onText: string;
  offText: string;
  disabled?: boolean;
};

export function Switch({ checked, onChange, label, onText, offText, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-3 text-[16px] disabled:cursor-not-allowed disabled:opacity-45"
    >
      <span>{checked ? onText : offText}</span>
      <span
        aria-hidden="true"
        className={cx(
          "relative block h-7 w-[50px] shrink-0 rounded-full transition-colors duration-[120ms]",
          checked ? "bg-good-icon" : "bg-track",
        )}
      >
        <span
          className={cx(
            "absolute top-[3px] left-[3px] size-[22px] rounded-full bg-white transition-transform duration-[120ms]",
            checked && "translate-x-[22px]",
          )}
        />
      </span>
    </button>
  );
}
