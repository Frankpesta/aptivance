import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalMutation } from "../_generated/server";
import { findByEmail } from "../auth/internal";
import {
  cleanName,
  emailProblem,
  nameProblem,
  normaliseEmail,
  searchTextFor,
} from "../lib/accounts";

/**
 * Makes the first owner and emails them an invitation. Works once.
 * pnpm exec convex run admin/bootstrap:createOwner '{"email":"...","name":"..."}'
 */
export const createOwner = internalMutation({
  args: { email: v.string(), name: v.string() },
  returns: v.string(),
  handler: async (ctx, args) => {
    const email = normaliseEmail(args.email);
    const name = cleanName(args.name);
    const problem = nameProblem(name) ?? emailProblem(email);
    if (problem) throw new Error(problem);
    const admins = ctx.db.query("users").withIndex("by_role", (q) => q.eq("role", "admin"));
    for await (const admin of admins) {
      if (admin.isOwner) throw new Error("There is already an owner. They can invite others.");
    }
    if (await findByEmail(ctx, email)) {
      throw new Error("That email already has an account. Use a different one.");
    }
    const userId = await ctx.db.insert("users", {
      email,
      name,
      searchText: searchTextFor(name, email),
      role: "admin",
      isOwner: true,
      status: "active",
    });
    await ctx.scheduler.runAfter(0, internal.emails.send.adminInvite, { userId });
    return "Invitation sent. It works for 72 hours.";
  },
});
