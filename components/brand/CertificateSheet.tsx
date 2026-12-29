import { cx } from "@/lib/cx";

type CertificateSheetProps = {
  studentName: string;
  courseTitle: string;
  /** Already formatted: "4 December 2026" */
  issuedOn: string;
  code: string;
  className?: string;
};

/** The certificate as drawn on screen. The PDF repeats this layout and adds a QR code. */
export function CertificateSheet({
  studentName,
  courseTitle,
  issuedOn,
  code,
  className,
}: CertificateSheetProps) {
  return (
    <div
      className={cx(
        "flex min-h-[250px] flex-col justify-between gap-6 bg-white p-7 text-ink shadow-[14px_14px_0_var(--color-kola)] sm:aspect-[1.42]",
        className,
      )}
    >
      <strong className="text-[18px]">Aptivance</strong>
      <p>
        <span className="text-ink-muted">This certifies that</span>
        <span className="block text-[clamp(26px,2.8vw,38px)] leading-[1.1] font-bold text-balance break-words text-kola">
          {studentName}
        </span>
        completed {courseTitle}
      </p>
      <p className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t-2 border-kola pt-2.5 text-[15px]">
        <span>{issuedOn}</span>
        <strong>{code}</strong>
      </p>
    </div>
  );
}
