import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { resend } from "./emails/client";

const http = httpRouter();

http.route({
  path: "/webhooks/resend",
  method: "POST",
  // Checks Resend's signature itself, and refuses anything unsigned
  handler: httpAction(async (ctx, request) => await resend.handleResendEventWebhook(ctx, request)),
});

export default http;
