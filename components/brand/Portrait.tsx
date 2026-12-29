import Image from "next/image";
import { cx } from "@/lib/cx";
import { PORTRAITS, type PortraitKey } from "./portraits";

type PortraitProps = {
  course: PortraitKey;
  /** "panel" keeps the top of the drawing. "face" suits small, wide boxes */
  crop?: "panel" | "face";
  /** Sets the size. The picture fills it */
  className?: string;
  /** For the first screen only, so it loads early */
  eager?: boolean;
};

/** An illustration, not a student. Never put a quote or a name beside it. */
export function Portrait({ course, crop = "panel", className, eager = false }: PortraitProps) {
  return (
    <span className={cx("relative block overflow-hidden", PORTRAITS[course].ground, className)}>
      <Image
        src={`/art/${course}.svg`}
        alt=""
        fill
        unoptimized
        loading={eager ? "eager" : "lazy"}
        className={cx("object-cover", crop === "panel" ? "object-[50%_0]" : "object-[50%_8%]")}
      />
    </span>
  );
}
