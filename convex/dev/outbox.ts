import { v } from "convex/values";
import { internalQuery } from "../_generated/server";
import { requireDevelopment } from "../lib/env";

/**
 * The newest emails, with their links. Outside production they are kept here, not sent.
 * pnpm exec convex run dev/outbox:latest '{"to":"you@example.com"}'
 */
export const latest = internalQuery({
  args: { to: v.string() },
  returns: v.array(v.object({ subject: v.string(), text: v.string() })),
  handler: async (ctx, { to }) => {
    requireDevelopment();
    const emails = await ctx.db
      .query("devOutbox")
      .withIndex("by_to", (q) => q.eq("to", to))
      .order("desc")
      .take(5);
    return emails.map(({ subject, text }) => ({ subject, text }));
  },
});
