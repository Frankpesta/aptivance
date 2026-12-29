import { cx } from "@/lib/cx";
import type { PortraitKey } from "./portraits";
import { workSampleArt } from "./work-sample-art";

type WorkSampleProps = {
  course: PortraitKey;
  /** The solid shadow. Use kola-deep when the sheet lies on kola */
  shadow?: "kola" | "kola-deep";
  className?: string;
};

/** A drawn page showing what a student makes. Always put the words beside it. */
export function WorkSample({ course, shadow = "kola", className }: WorkSampleProps) {
  return (
    <div
      className={cx(
        shadow === "kola"
          ? "shadow-[14px_14px_0_var(--color-kola)]"
          : "shadow-[10px_10px_0_var(--color-kola-deep)]",
        className,
      )}
    >
      <svg viewBox="0 0 300 400" aria-hidden="true" className="block w-full bg-white font-sans">
        {workSampleArt[course]}
      </svg>
    </div>
  );
}
