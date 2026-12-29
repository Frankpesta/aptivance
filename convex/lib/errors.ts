import { ConvexError } from "convex/values";

/** Every code a browser may receive. Listed in docs/06-backend-functions.md. */
export const ERROR_CODES = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NO_ACCESS",
  "NOT_FOUND",
  "INVALID_INPUT",
  "RATE_LIMITED",
  "CATEGORY_IN_USE",
  "COURSE_NOT_READY",
  "MODULE_LOCKED",
  "ATTEMPT_CLOSED",
  "COOLDOWN",
  "ALREADY_SUBMITTED",
  "ALREADY_ENROLLED",
  "PRICE_CHANGED",
  "PAYSTACK_UNAVAILABLE",
  "SLOT_TAKEN",
  "NO_CREDITS",
  "TOO_LATE",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];
export type AppErrorData = { code: ErrorCode; message: string };

/** `message` is read by a person: say what happened, then what to do. */
export function appError(code: ErrorCode, message: string): ConvexError<AppErrorData> {
  return new ConvexError({ code, message });
}

/** Works in the browser and on the server. Null for anything we did not throw ourselves. */
export function readAppError(error: unknown): AppErrorData | null {
  if (!(error instanceof ConvexError)) return null;
  const data: unknown = error.data;
  if (typeof data !== "object" || data === null) return null;
  const { code, message } = data as Record<string, unknown>;
  if (typeof message !== "string") return null;
  const known = ERROR_CODES.find((c) => c === code);
  return known ? { code: known, message } : null;
}
