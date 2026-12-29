import Image from "next/image";
import { cx } from "@/lib/cx";
import { Portrait } from "./Portrait";
import type { PortraitKey } from "./portraits";

type CourseCoverProps = {
  /** An uploaded picture, if the admin added one */
  coverUrl?: string;
  /** The drawing for this course, if one exists yet */
  portrait?: PortraitKey;
  sizes?: string;
  className?: string;
};

/** The uploaded cover, then the portrait, then plain colour. Never another course's person. */
export function CourseCover({ coverUrl, portrait, sizes = "50vw", className }: CourseCoverProps) {
  if (coverUrl) {
    return (
      <span className={cx("relative block overflow-hidden bg-petal", className)}>
        <Image src={coverUrl} alt="" fill sizes={sizes} className="object-cover" />
      </span>
    );
  }
  if (portrait) return <Portrait course={portrait} crop="face" className={className} />;
  return <span aria-hidden="true" className={cx("block bg-blush", className)} />;
}
