export type Currency = "NGN" | "USD";

export const LAGOS = "Africa/Lagos";

const SYMBOL: Record<Currency, string> = { NGN: "₦", USD: "$" };

/**
 * The only place money becomes text. `minor` is kobo or cents.
 * Built by hand because some browsers print "NGN" in place of the Naira sign.
 */
export function formatMoney(minor: number, currency: Currency): string {
  if (!Number.isSafeInteger(minor)) {
    throw new RangeError(`Money must be a whole number of minor units, got ${minor}`);
  }
  const abs = Math.abs(minor);
  const major = Math.floor(abs / 100).toLocaleString("en-GB");
  const rest = abs % 100;
  const decimals = rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`;
  return `${minor < 0 ? "-" : ""}${SYMBOL[currency]}${major}${decimals}`;
}

function part(ms: number, timeZone: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(ms);
}

/** "4 December 2026" */
export function formatDate(ms: number, timeZone = LAGOS): string {
  return part(ms, timeZone, { day: "numeric", month: "long", year: "numeric" });
}

/** "Tuesday 19 January". Joined by hand, since Intl adds a comma in some versions. */
export function formatDay(ms: number, timeZone = LAGOS): string {
  return `${part(ms, timeZone, { weekday: "long" })} ${part(ms, timeZone, { day: "numeric", month: "long" })}`;
}

/** "12:30" */
export function formatTime(ms: number, timeZone = LAGOS): string {
  return part(ms, timeZone, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

/** "2026-12-04", the key used by dailyStats */
export function dayKey(ms: number, timeZone = LAGOS): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ms);
}

/** "240 KB", "1.2 MB" */
export function formatFileSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 999_500) return `${Math.round(bytes / 1000)} KB`;
  return `${(bytes / 1_000_000).toFixed(1).replace(/\.0$/, "")} MB`;
}
