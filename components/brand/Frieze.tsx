import { cx } from "@/lib/cx";
import { Portrait } from "./Portrait";
import { PORTRAIT_KEYS } from "./portraits";

/** A full-width row of portraits. Decoration, so screen readers skip it. */
export function Frieze({ tall = false }: { tall?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        "flex overflow-hidden",
        tall ? "h-[clamp(280px,38vw,560px)]" : "h-[clamp(220px,27vw,400px)]",
      )}
    >
      {PORTRAIT_KEYS.map((course) => (
        <Portrait key={course} course={course} className="h-full min-w-0 flex-1" />
      ))}
    </div>
  );
}
