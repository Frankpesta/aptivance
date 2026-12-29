import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** One sentence on what goes here, and one button to begin. */
export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-5 bg-petal p-[clamp(22px,3vw,38px)]">
      <p className="max-w-[56ch] text-[19px]">{children}</p>
      {action}
    </div>
  );
}

/** Says what went wrong and what to do. `action` is usually "Try again". */
export function ErrorState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-5 bg-bad-bg p-[clamp(22px,3vw,38px)] text-bad"
    >
      <p className="max-w-[56ch] text-[19px] font-medium">{children}</p>
      {action}
    </div>
  );
}

/** Holds the space of what is loading. Give it the same height, so nothing jumps. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx("bg-petal motion-safe:animate-pulse", className)} />;
}

export function LoadingState({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
