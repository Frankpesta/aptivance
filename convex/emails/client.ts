import { Resend } from "@convex-dev/resend";
import { components, internal } from "../_generated/api";
import { isTestMode } from "../lib/env";

export const resend: Resend = new Resend(components.resend, {
  testMode: isTestMode(),
  onEmailEvent: internal.emails.events.onEvent,
});
