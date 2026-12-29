import { v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { findByEmail, findPassword } from "../auth/internal";
import { searchTextFor } from "../lib/accounts";
import { requireDevelopment } from "../lib/env";
import { role } from "../schema";

export const savePassword = internalMutation({
  args: { email: v.string(), hash: v.string() },
  returns: v.null(),
  handler: async (ctx, { email, hash }) => {
    requireDevelopment();
    const user = await findByEmail(ctx, email);
    if (!user) throw new Error(`Nobody here uses ${email}. Run dev/seed:run first.`);
    const password = await findPassword(ctx, user._id);
    if (password) await ctx.db.delete("passwords", password._id);
    await ctx.db.insert("passwords", { userId: user._id, hash, updatedAt: Date.now() });
    return null;
  },
});

/** Browser tests make people at this address only, so this can never touch anyone else. */
const TEST_ADDRESS = /^e2e-[a-z0-9-]+@example\.com$/;

export const addTestPerson = internalMutation({
  args: { email: v.string(), name: v.string(), hash: v.string(), role, isOwner: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { email, name, hash, role, isOwner }) => {
    requireDevelopment();
    if (!TEST_ADDRESS.test(email)) throw new Error("Test people use e2e-...@example.com.");
    const userId = await ctx.db.insert("users", {
      email,
      name,
      searchText: searchTextFor(name, email),
      role,
      isOwner,
      emailVerifiedAt: Date.now(),
      status: "active",
    });
    await ctx.db.insert("passwords", { userId, hash, updatedAt: Date.now() });
    return null;
  },
});

/** Removes the accounts the browser tests made. */
export const removeTestAccounts = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    requireDevelopment();
    const people = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.gte("email", "e2e-").lt("email", "e2e."))
      .take(100);
    let removed = 0;
    for (const user of people) {
      if (!TEST_ADDRESS.test(user.email)) continue;
      for (const table of ["passwords", "sessions"] as const) {
        const rows = ctx.db.query(table).withIndex("by_user", (q) => q.eq("userId", user._id));
        for await (const row of rows) await ctx.db.delete(row._id);
      }
      const links = ctx.db
        .query("authTokens")
        .withIndex("by_user_kind", (q) => q.eq("userId", user._id));
      for await (const link of links) await ctx.db.delete("authTokens", link._id);
      const audits = ctx.db
        .query("auditLog")
        .withIndex("by_actor", (q) => q.eq("actorId", user._id));
      for await (const entry of audits) await ctx.db.delete("auditLog", entry._id);
      const emails = ctx.db.query("devOutbox").withIndex("by_to", (q) => q.eq("to", user.email));
      for await (const email of emails) await ctx.db.delete("devOutbox", email._id);
      await ctx.db.delete("users", user._id);
      removed++;
    }
    return removed;
  },
});
