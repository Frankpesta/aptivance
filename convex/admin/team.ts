import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import { findByEmail, findPassword, revokeSessions } from "../auth/internal";
import {
  cleanName,
  emailProblem,
  nameProblem,
  normaliseEmail,
  searchTextFor,
} from "../lib/accounts";
import { writeAudit } from "../lib/audit";
import { appError } from "../lib/errors";
import { requireOwner } from "../lib/guards";

const TEAM_MAX = 50;

async function activeAdmins(ctx: QueryCtx | MutationCtx) {
  const admins = await ctx.db
    .query("users")
    .withIndex("by_role", (q) => q.eq("role", "admin"))
    .take(200);
  return admins.filter((admin) => admin.status === "active");
}

async function inviteExpiry(ctx: QueryCtx, userId: Id<"users">): Promise<number | null> {
  const invite = await ctx.db
    .query("authTokens")
    .withIndex("by_user_kind", (q) => q.eq("userId", userId).eq("kind", "admin_invite"))
    .order("desc")
    .first();
  return invite?.expiresAt ?? null;
}

export const list = query({
  args: {},
  returns: v.array(
    v.object({
      userId: v.id("users"),
      name: v.string(),
      email: v.string(),
      isOwner: v.boolean(),
      isYou: v.boolean(),
      /** False until they accept the invitation */
      joined: v.boolean(),
      inviteExpiresAt: v.union(v.number(), v.null()),
    }),
  ),
  handler: async (ctx) => {
    const owner = await requireOwner(ctx);
    return await Promise.all(
      (await activeAdmins(ctx)).map(async (admin) => {
        const joined = (await findPassword(ctx, admin._id)) !== null;
        return {
          userId: admin._id,
          name: admin.name,
          email: admin.email,
          isOwner: admin.isOwner,
          isYou: admin._id === owner._id,
          joined,
          inviteExpiresAt: joined ? null : await inviteExpiry(ctx, admin._id),
        };
      }),
    );
  },
});

/** Inviting someone who has not accepted yet sends a fresh link and cancels the old one. */
export const invite = mutation({
  args: { name: v.string(), email: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireOwner(ctx);
    const email = normaliseEmail(args.email);
    const name = cleanName(args.name);
    const problem = nameProblem(name) ?? emailProblem(email);
    if (problem) throw appError("INVALID_INPUT", problem);

    const existing = await findByEmail(ctx, email);
    let userId: Id<"users">;
    if (!existing) {
      if ((await activeAdmins(ctx)).length >= TEAM_MAX) {
        throw appError(
          "INVALID_INPUT",
          `A team can have ${TEAM_MAX} people. Remove someone first.`,
        );
      }
      userId = await ctx.db.insert("users", {
        email,
        name,
        searchText: searchTextFor(name, email),
        role: "admin",
        isOwner: false,
        status: "active",
      });
    } else {
      // A student account is never turned into an admin one. Anyone could have made it
      if (existing.role !== "admin") {
        throw appError("INVALID_INPUT", "That email has a student account. Use a different one.");
      }
      if (existing.status === "active" && (await findPassword(ctx, existing._id))) {
        throw appError("INVALID_INPUT", "That person is already on the team.");
      }
      userId = existing._id;
      await ctx.db.patch("users", userId, {
        name,
        searchText: searchTextFor(name, email),
        status: "active",
      });
    }
    await writeAudit(ctx, owner, "team.invite", { table: "users", id: userId });
    await ctx.scheduler.runAfter(0, internal.emails.send.adminInvite, { userId });
    return null;
  },
});

/** Ends their access at once. The record stays, because past work points to it. */
export const remove = mutation({
  args: { userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const owner = await requireOwner(ctx);
    const person = await ctx.db.get("users", userId);
    if (!person || person.role !== "admin" || person.status !== "active") {
      throw appError("NOT_FOUND", "That person is no longer on the team.");
    }
    if (person.isOwner) {
      const owners = (await activeAdmins(ctx)).filter((admin) => admin.isOwner);
      if (owners.length <= 1) {
        throw appError(
          "INVALID_INPUT",
          "Aptivance needs an owner, so the last one cannot be removed.",
        );
      }
    }
    await ctx.db.patch("users", userId, { status: "suspended", isOwner: false });
    await revokeSessions(ctx, userId);
    // Without a password they cannot come back except through a new invitation
    const password = await findPassword(ctx, userId);
    if (password) await ctx.db.delete("passwords", password._id);
    for (const kind of ["admin_invite", "reset_password"] as const) {
      const links = ctx.db
        .query("authTokens")
        .withIndex("by_user_kind", (q) => q.eq("userId", userId).eq("kind", kind));
      for await (const link of links) await ctx.db.delete("authTokens", link._id);
    }
    await writeAudit(ctx, owner, "team.remove", { table: "users", id: userId });
    return null;
  },
});
