import { cx } from "@/lib/cx";

type PassLineProps = {
  passMark: number;
  /** Pixels for each point. Must match the columns it crosses */
  scale: number;
  label?: string;
  className?: string;
};

/**
 * The marigold rule a score rises to meet. It always means the pass mark.
 * Its parent is positioned, and its foot is a score of 0.
 */
export function PassLine({ passMark, scale, label, className }: PassLineProps) {
  return (
    <div
      aria-hidden="true"
      style={{ bottom: passMark * scale }}
      className={cx("pointer-events-none absolute h-[3px] bg-marigold", className)}
    >
      {label && (
        <span className="absolute right-[60px] bottom-[5px] text-[16px] font-semibold whitespace-nowrap text-marigold">
          {label}
        </span>
      )}
    </div>
  );
}
