/**
 * Where to go after signing in. Accepts only an address on this site,
 * so a link to our sign-in page can never send someone elsewhere.
 */
export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string" || !/^\/(?!\/)[^\\\p{Cc}]*$/u.test(next)) return null;
  const base = "https://aptivance.invalid";
  try {
    const url = new URL(next, base);
    return url.origin === base ? `${url.pathname}${url.search}` : null;
  } catch {
    return null;
  }
}

/** Everyone has a home. A student is never sent to the admin area. */
export function landingPath(role: "admin" | "student", next: string | null): string {
  const isAdminPath = next !== null && /^\/admin(\/|\?|$)/.test(next);
  if (next !== null && (role === "admin" || !isAdminPath)) return next;
  return role === "admin" ? "/admin" : "/learn";
}

/** Keeps `next` when moving between sign in and sign up. */
export function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
