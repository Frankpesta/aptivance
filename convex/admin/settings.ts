import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import { emailProblem, normaliseEmail } from "../lib/accounts";
import { writeAudit } from "../lib/audit";
import { appError } from "../lib/errors";
import { requireOwner } from "../lib/guards";

async function globalSettings(ctx: QueryCtx | MutationCtx) {
  return await ctx.db
    .query("settings")
    .withIndex("by_key", (q) => q.eq("key", "global"))
    .unique();
}

export const get = query({
  args: {},
  returns: v.object({ usdEnabled: v.boolean(), supportEmail: v.string() }),
  handler: async (ctx) => {
    await requireOwner(ctx);
    const settings = await globalSettings(ctx);
    return {
      usdEnabled: settings?.usdEnabled ?? false,
      supportEmail: settings?.supportEmail ?? "",
    };
  },
});

export const update = mutation({
  args: { usdEnabled: v.boolean(), supportEmail: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireOwner(ctx);
    const problem = emailProblem(args.supportEmail);
    if (problem) throw appError("INVALID_INPUT", problem);
    const change = {
      usdEnabled: args.usdEnabled,
      supportEmail: normaliseEmail(args.supportEmail),
    };
    const settings = await globalSettings(ctx);
    const id = settings
      ? settings._id
      : await ctx.db.insert("settings", { key: "global", timezone: "Africa/Lagos", ...change });
    if (settings) await ctx.db.patch("settings", id, change);
    await writeAudit(ctx, owner, "settings.update", { table: "settings", id });
    return null;
  },
});
