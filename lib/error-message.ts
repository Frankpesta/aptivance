import { readAppError } from "@/convex/lib/errors";

/** The words to show when a Convex call fails. */
export function errorMessage(error: unknown): string {
  return readAppError(error)?.message ?? "Something went wrong on our side. Try again in a moment.";
}
