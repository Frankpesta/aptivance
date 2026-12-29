import { COUNTRY_CODES } from "@/convex/lib/countries";

/** Nigeria first, then the rest by name. */
export function countryOptions(): Array<{ code: string; name: string }> {
  const names = new Intl.DisplayNames(["en-GB"], { type: "region" });
  const all = COUNTRY_CODES.map((code) => ({ code, name: names.of(code) ?? code }));
  all.sort((a, b) => a.name.localeCompare(b.name, "en-GB"));
  return [...all.filter((c) => c.code === "NG"), ...all.filter((c) => c.code !== "NG")];
}
