import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant = "primary" | "accent" | "outline" | "outline-light" | "danger";
export type ButtonSize = "small" | "regular" | "large" | "form";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-kola text-white hover:bg-kola-soft",
  accent: "bg-marigold text-kola hover:bg-white",
  outline: "border-[1.5px] border-kola text-kola hover:bg-kola hover:text-white",
  "outline-light": "border-[1.5px] border-white text-white hover:bg-white hover:text-kola",
  danger: "border-[1.5px] border-bad-link text-bad-link hover:bg-bad-link hover:text-white",
};

const SIZE: Record<ButtonSize, string> = {
  small: "px-[18px] py-[10.5px] text-[16px]",
  regular: "px-[22px] py-[13px] text-[17px]",
  large: "px-7 py-[17px] text-[19px]",
  /** Fills the width of a short form */
  form: "w-full px-[22px] py-4 text-[18px]",
};

function buttonClass(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cx(
    "inline-flex min-h-11 items-center justify-center rounded-control text-center font-semibold",
    "transition-colors duration-[120ms]",
    "disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-progress aria-busy:opacity-100",
    VARIANT[variant],
    SIZE[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** While true the button keeps its width, shows `busyText` and cannot be pressed. */
  busy?: boolean;
  busyText?: string;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "regular",
  busy = false,
  busyText = "Saving",
  type = "button",
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={buttonClass(variant, size, className)}
    >
      {/* Both words share one grid cell, so the wider one always sets the width */}
      <span className="grid">
        <span className={cx("col-start-1 row-start-1", busy && "invisible")}>{children}</span>
        {busy && <span className="col-start-1 row-start-1">{busyText}</span>}
      </span>
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize };

/** Looks like a button, goes somewhere. Use Button for anything that acts. */
export function ButtonLink({
  variant = "primary",
  size = "regular",
  className,
  ...rest
}: ButtonLinkProps) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}
