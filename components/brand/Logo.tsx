import { cx } from "@/lib/cx";

type LogoProps = { size?: "site" | "app"; onKola?: boolean; className?: string };

export function Logo({ size = "site", onKola = false, className }: LogoProps) {
  const px = size === "site" ? 30 : 27;
  const side = onKola ? "fill-blush" : "fill-rose";
  return (
    <span
      className={cx(
        "inline-flex items-center font-bold tracking-[-0.02em]",
        size === "site" ? "gap-3 text-[25px]" : "gap-[11px] text-[22px]",
        onKola ? "text-white" : "text-kola",
        className,
      )}
    >
      <svg width={px} height={px} viewBox="0 0 30 30" aria-hidden="true">
        <rect x="1" y="12" width="7" height="17" className={side} />
        <rect x="11" y="6" width="7" height="23" className={side} />
        <rect x="21" y="1" width="7" height="28" className={onKola ? "fill-white" : "fill-kola"} />
        <rect x="0" y="15" width="30" height="3" className="fill-marigold" />
      </svg>
      Aptivance
    </span>
  );
}
