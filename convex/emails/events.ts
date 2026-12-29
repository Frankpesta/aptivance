import { vOnEmailEventArgs } from "@convex-dev/resend";
import { v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { findByEmail } from "../auth/internal";
import { normaliseEmail } from "../lib/accounts";

/** Resend tells us what happened to each email. A bounce stops further sending. */
export const onEvent = internalMutation({
  args: vOnEmailEventArgs,
  returns: v.null(),
  handler: async (ctx, { event }) => {
    // Resend also calls these "Transient", such as a full mailbox. Those may work next time
    if (event.type !== "email.bounced" || event.data.bounce.type !== "Permanent") return null;
    const addresses = Array.isArray(event.data.to) ? event.data.to : [event.data.to];
    for (const address of addresses) {
      const user = await findByEmail(ctx, normaliseEmail(address));
      if (user) await ctx.db.patch("users", user._id, { emailBouncedAt: Date.now() });
    }
    return null;
  },
});
