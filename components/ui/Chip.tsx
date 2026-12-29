import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type ChipTone = "good" | "waiting" | "problem" | "neutral";

const TONE: Record<ChipTone, string> = {
  good: "bg-good-bg text-good",
  waiting: "bg-wait-bg text-wait",
  problem: "bg-bad-bg text-bad",
  neutral: "bg-neutral-bg text-ink-soft",
};

/** Status only. Always a word, never colour alone. */
export function Chip({ tone, children }: { tone: ChipTone; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-block rounded-[3px] px-2.5 py-[3px] text-[15px] font-semibold whitespace-nowrap",
        TONE[tone],
      )}
    >
      {children}
    </span>
  );
}
